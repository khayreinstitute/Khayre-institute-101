import crypto from 'crypto';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import dotenv from 'dotenv';
import { DEFAULT_SITE_SETTINGS, INITIAL_STORE_DATA } from '../src/data/seedData.ts';
import type {
  Booking,
  Consultant,
  ContactMessage,
  Course,
  Enrollment,
  PdfPurchase,
  PdfResource,
  Project,
  PublicStoreData,
  SiteSettings,
  StoreData,
} from '../src/types.ts';

dotenv.config();

const IS_VERCEL = Boolean(process.env.VERCEL);
const BUNDLED_DATA_DIR = path.resolve(process.cwd(), 'data');
const BUNDLED_DATA_FILE = path.join(BUNDLED_DATA_DIR, 'store.json');
const BUNDLED_UPLOADS_DIR = path.join(BUNDLED_DATA_DIR, 'uploads');

const DATA_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), 'khayre-institute-data')
  : BUNDLED_DATA_DIR;
const DATA_FILE = path.join(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

const SESSION_SECRET =
  (process.env.SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const REVOKED_TOKENS = new Set<string>();

let memoryStore: StoreData | null = null;

interface TokenPayload {
  u: string;
  iat: number;
  exp: number;
}

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

function sanitizeUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

function verifyAdminCredentials(username: string, password: string, store: StoreData): boolean {
  const envUser = (process.env.ADMIN_USERNAME || '').trim();
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  if (envUser && envPass) {
    return (
      safeStringEqual(username.toLowerCase(), envUser.toLowerCase()) &&
      safeStringEqual(password, envPass)
    );
  }
  if (!store.adminAuth?.username || !store.adminAuth?.passwordHash) return false;
  return (
    safeStringEqual(username.toLowerCase(), store.adminAuth.username.toLowerCase()) &&
    verifyPasswordHash(password, store.adminAuth.passwordHash)
  );
}

function isAdminConfigured(store: StoreData): boolean {
  const envConfigured = Boolean(
    (process.env.ADMIN_USERNAME || '').trim() && (process.env.ADMIN_PASSWORD || '').trim()
  );
  return envConfigured || Boolean(store.adminAuth?.username && store.adminAuth?.passwordHash);
}

function signTokenPayload(encodedPayload: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(encodedPayload).digest('base64url');
}

function issueAdminToken(username: string): string {
  const now = Date.now();
  const payload: TokenPayload = {
    u: username,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = signTokenPayload(encoded);
  return `${encoded}.${sig}`;
}

function getSession(token: string | undefined): { username: string; expiresAt: number } | null {
  if (!token || REVOKED_TOKENS.has(token)) return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = signTokenPayload(encoded);
  const bufSig = Buffer.from(sig);
  const bufExpected = Buffer.from(expectedSig);
  if (bufSig.length !== bufExpected.length || !crypto.timingSafeEqual(bufSig, bufExpected)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8')
    ) as Partial<TokenPayload>;
    if (!decoded.u || typeof decoded.exp !== 'number') return null;
    if (Date.now() > decoded.exp) return null;
    return { username: decoded.u, expiresAt: decoded.exp };
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const session = getSession(extractBearerToken(req));
  if (!session) {
    res.status(401).json({ error: 'Fadlan ku gal Username iyo Password-kaaga maamulka.' });
    return;
  }
  next();
}

function normalizeStore(parsed: Partial<StoreData>): StoreData {
  return {
    courses: parsed.courses && parsed.courses.length > 0 ? parsed.courses : INITIAL_STORE_DATA.courses,
    projects: parsed.projects && parsed.projects.length > 0 ? parsed.projects : INITIAL_STORE_DATA.projects,
    consultants:
      parsed.consultants && parsed.consultants.length > 0
        ? parsed.consultants
        : INITIAL_STORE_DATA.consultants,
    bookings: parsed.bookings ?? INITIAL_STORE_DATA.bookings,
    enrollments: parsed.enrollments ?? INITIAL_STORE_DATA.enrollments,
    pdfResources:
      parsed.pdfResources && parsed.pdfResources.length > 0
        ? parsed.pdfResources
        : INITIAL_STORE_DATA.pdfResources,
    pdfPurchases: parsed.pdfPurchases ?? [],
    contactMessages: parsed.contactMessages ?? [],
    siteSettings: {
      ...DEFAULT_SITE_SETTINGS,
      ...(parsed.siteSettings ?? {}),
    },
    adminAuth: parsed.adminAuth,
  };
}

function cloneInitialStore(): StoreData {
  return JSON.parse(JSON.stringify(INITIAL_STORE_DATA)) as StoreData;
}

function ensureStore(): StoreData {
  if (memoryStore) {
    return memoryStore;
  }

  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
  } catch {
    // Non-writable environment: continue safely with memoryStore
  }

  const candidatePaths = IS_VERCEL ? [DATA_FILE, BUNDLED_DATA_FILE] : [DATA_FILE];

  for (const filePath of candidatePaths) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<StoreData>;
        const merged = normalizeStore(parsed);
        memoryStore = merged;
        if (filePath !== DATA_FILE) {
          try {
            fs.writeFileSync(DATA_FILE, JSON.stringify(merged, null, 2), 'utf-8');
          } catch {
            // Ignore write errors in read-only runtimes
          }
        }
        return merged;
      }
    } catch {
      // Try next fallback
    }
  }

  const fallback = cloneInitialStore();
  memoryStore = fallback;
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
  } catch {
    // Ignore write errors in read-only runtimes
  }
  return fallback;
}

function saveStore(data: StoreData): void {
  memoryStore = data;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch {
    // Preserve in-memory state cleanly when filesystem is read-only
  }
}

function buildPublicStore(store: StoreData): PublicStoreData {
  return {
    courses: store.courses,
    projects: store.projects,
    consultants: store.consultants,
    bookedSlots: store.bookings.map((b) => ({
      consultantId: b.consultantId,
      date: b.date,
      timeSlot: b.timeSlot,
      status: b.status,
    })),
    pdfResources: store.pdfResources,
    siteSettings: store.siteSettings ?? DEFAULT_SITE_SETTINGS,
  };
}

function sanitizeAdminStore(store: StoreData): Omit<StoreData, 'adminAuth'> {
  const { adminAuth: _removed, ...safe } = store;
  return {
    ...safe,
    siteSettings: safe.siteSettings ?? DEFAULT_SITE_SETTINGS,
  };
}

export function createApiApp(): Express {
  const app = express();
  app.set('trust proxy', 1);

  ensureStore();

  // Production security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Serve uploaded files safely (primary writable dir + bundled fallback)
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));
  if (IS_VERCEL && fs.existsSync(BUNDLED_UPLOADS_DIR)) {
    app.use('/uploads', express.static(BUNDLED_UPLOADS_DIR, { maxAge: '7d' }));
  }

  // Binary upload endpoint for Admin (Cover Images, PDFs, Videos)
  app.post(
    '/api/upload',
    requireAdmin,
    express.raw({
      type: [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'application/pdf',
        'video/mp4',
        'video/webm',
        'video/quicktime',
      ],
      limit: '80mb',
    }),
    (req, res) => {
      const contentType = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      const ext = ALLOWED_MIME_EXT[contentType];
      if (!ext) {
        res.status(400).json({
          error: 'Nooca faylka lama oggola. Isticmaal JPG, PNG, WEBP, PDF, ama MP4/WEBM.',
        });
        return;
      }
      const body = req.body as Buffer;
      if (!Buffer.isBuffer(body) || body.length === 0) {
        res.status(400).json({ error: 'Faylku waa maran yahay.' });
        return;
      }

      let decodedName = String(req.headers['x-filename'] || 'file');
      try {
        decodedName = decodeURIComponent(decodedName);
      } catch {
        // Keep raw fallback
      }
      const baseOnly =
        path
          .basename(decodedName, path.extname(decodedName))
          .replace(/[^a-zA-Z0-9_-]/g, '_')
          .slice(0, 48) || 'asset';
      const safeName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${baseOnly}${ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, safeName);

      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Magaca faylku ma saxna.' });
        return;
      }

      try {
        if (!fs.existsSync(UPLOADS_DIR)) {
          fs.mkdirSync(UPLOADS_DIR, { recursive: true });
        }
        fs.writeFileSync(targetPath, body);
      } catch {
        res.status(500).json({
          error: 'Kaydinta faylka wey fashilantay. Isticmaal link dibadda ah haddii faylku weyn yahay.',
        });
        return;
      }

      res.status(201).json({
        url: `/uploads/${safeName}`,
        fileName: path.basename(decodedName).slice(0, 80),
        mimeType: contentType,
        size: body.length,
      });
    }
  );

  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'khayre-agritech-platform',
      env: process.env.NODE_ENV || 'development',
      runtime: IS_VERCEL ? 'vercel-serverless' : 'node-server',
    });
  });

  // Public catalog store (PII excluded)
  app.get('/api/store', (_req, res) => {
    const store = ensureStore();
    res.json(buildPublicStore(store));
  });

  // Admin Username + Password authentication routes
  app.get('/api/admin/status', (req, res) => {
    const store = ensureStore();
    const session = getSession(extractBearerToken(req));
    res.json({
      configured: isAdminConfigured(store),
      authenticated: Boolean(session),
      username: session?.username || null,
    });
  });

  app.post('/api/admin/bootstrap', (req, res) => {
    const store = ensureStore();
    if (isAdminConfigured(store)) {
      res.status(409).json({
        error: 'Username iyo Password hore ayaa loo dejiyay. Fadlan ku gal foomka gelitaanka.',
      });
      return;
    }
    const { username, password } = req.body as { username?: string; password?: string };
    const cleanUser = (username || '').trim();
    const cleanPass = (password || '').trim();
    if (cleanUser.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(cleanUser)) {
      res.status(400).json({
        error: 'Username-ku waa inuu ahaadaa ugu yaraan 3 xaraf (xarfo, lambar, . ama _).',
      });
      return;
    }
    if (cleanPass.length < 6) {
      res.status(400).json({
        error: 'Password-ku waa inuu ahaadaa ugu yaraan 6 xaraf ama lambar.',
      });
      return;
    }
    store.adminAuth = {
      username: cleanUser,
      passwordHash: hashPassword(cleanPass),
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);
    const token = issueAdminToken(cleanUser);
    res.status(201).json({
      token,
      username: cleanUser,
      data: sanitizeAdminStore(store),
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const store = ensureStore();
    if (!isAdminConfigured(store)) {
      res.status(400).json({ error: 'Fadlan marka hore samee Username iyo Password.' });
      return;
    }
    const { username, password } = req.body as { username?: string; password?: string };
    const cleanUser = (username || '').trim();
    const cleanPass = (password || '').trim();
    if (!cleanUser || !cleanPass || !verifyAdminCredentials(cleanUser, cleanPass, store)) {
      res.status(401).json({ error: 'Username-ka ama Password-ku waa khalad.' });
      return;
    }
    const resolvedUsername = store.adminAuth?.username || process.env.ADMIN_USERNAME || cleanUser;
    const token = issueAdminToken(resolvedUsername);
    res.json({
      token,
      username: resolvedUsername,
      data: sanitizeAdminStore(store),
    });
  });

  app.patch('/api/admin/credentials', requireAdmin, (req, res) => {
    const store = ensureStore();
    if ((process.env.ADMIN_USERNAME || '').trim() && (process.env.ADMIN_PASSWORD || '').trim()) {
      res.status(400).json({
        error: 'Aqoonsiga maamulka waxaa hadda laga maamulaa server environment variables.',
      });
      return;
    }
    const { currentPassword, newUsername, newPassword } = req.body as {
      currentPassword?: string;
      newUsername?: string;
      newPassword?: string;
    };
    if (!currentPassword || !store.adminAuth || !verifyPasswordHash(currentPassword, store.adminAuth.passwordHash)) {
      res.status(401).json({ error: 'Password-ka hadda jira ma saxna.' });
      return;
    }
    const nextUser = (newUsername || store.adminAuth.username).trim();
    if (nextUser.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(nextUser)) {
      res.status(400).json({ error: 'Username-ka cusub ma saxna.' });
      return;
    }
    const nextPass = (newPassword || '').trim();
    if (nextPass && nextPass.length < 6) {
      res.status(400).json({ error: 'Password-ka cusub waa inuu ahaadaa ugu yaraan 6 xaraf.' });
      return;
    }
    store.adminAuth = {
      username: nextUser,
      passwordHash: nextPass ? hashPassword(nextPass) : store.adminAuth.passwordHash,
      updatedAt: new Date().toISOString(),
    };
    saveStore(store);
    const token = issueAdminToken(nextUser);
    res.json({ ok: true, username: nextUser, token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) REVOKED_TOKENS.add(token);
    res.json({ ok: true });
  });

  // Authenticated full admin dataset
  app.get('/api/admin/data', requireAdmin, (_req, res) => {
    const store = ensureStore();
    res.json(sanitizeAdminStore(store));
  });

  // Admin: update Home Hero Banner & site contact settings
  app.patch('/api/admin/settings', requireAdmin, (req, res) => {
    const store = ensureStore();
    const body = req.body as Partial<SiteSettings>;
    const current = store.siteSettings ?? DEFAULT_SITE_SETTINGS;
    const nextSettings: SiteSettings = {
      heroBannerImage:
        body.heroBannerImage !== undefined
          ? sanitizeUrl(body.heroBannerImage) || DEFAULT_SITE_SETTINGS.heroBannerImage
          : current.heroBannerImage,
      heroHeadlineSo: body.heroHeadlineSo?.trim() || current.heroHeadlineSo,
      heroHeadlineEn: body.heroHeadlineEn?.trim() || current.heroHeadlineEn,
      heroSubtitleSo: body.heroSubtitleSo?.trim() || current.heroSubtitleSo,
      heroSubtitleEn: body.heroSubtitleEn?.trim() || current.heroSubtitleEn,
      location: body.location?.trim() || current.location,
      phone: body.phone?.trim() || current.phone,
      email: body.email?.trim() || current.email,
      workingHours: body.workingHours?.trim() || current.workingHours,
    };
    store.siteSettings = nextSettings;
    saveStore(store);
    res.json(nextSettings);
  });

  // Public: Student lookup by email or phone to track lessons/quizzes/certificates
  app.post('/api/student/lookup', (req, res) => {
    const store = ensureStore();
    const { identifier } = req.body as { identifier?: string };
    const q = (identifier || '').trim().toLowerCase();
    if (!q || q.length < 4) {
      res.status(400).json({ error: 'Fadlan geli email-kaaga ama lambarka taleefankaaga.' });
      return;
    }
    const matches = store.enrollments.filter(
      (e) =>
        e.studentEmail.toLowerCase() === q ||
        e.studentPhone.replace(/\s+/g, '').toLowerCase() === q.replace(/\s+/g, '')
    );
    res.json(matches);
  });

  // Public: Create a consultant booking
  app.post('/api/bookings', (req, res) => {
    const store = ensureStore();
    const body = req.body as Partial<Booking>;
    if (
      !body.consultantId ||
      !body.date ||
      !body.timeSlot ||
      !body.clientName ||
      !body.clientPhone ||
      !body.clientEmail
    ) {
      res.status(400).json({ error: 'Fadlan buuxi dhammaan xogta muhiimka ah ee ballanta.' });
      return;
    }

    const conflict = store.bookings.find(
      (b) =>
        b.consultantId === body.consultantId &&
        b.date === body.date &&
        b.timeSlot === body.timeSlot &&
        b.status !== 'La Baajiyay'
    );
    if (conflict) {
      res.status(409).json({
        error: 'Waqtigan la-taliyuhu hore ayuu u ballansan yahay. Fadlan dooro saacad kale.',
      });
      return;
    }

    const consultant = store.consultants.find((c) => c.id === body.consultantId);
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      referenceCode: `KHY-BK-${Math.floor(1000 + Math.random() * 9000)}`,
      consultantId: body.consultantId,
      consultantName: consultant?.name || body.consultantName || 'Khabiir Khayre',
      date: body.date,
      timeSlot: body.timeSlot,
      format: body.format === 'Toos / In-person' ? 'Toos / In-person' : 'Online / Zoom',
      clientName: body.clientName.trim(),
      clientPhone: body.clientPhone.trim(),
      clientEmail: body.clientEmail.trim(),
      notes: (body.notes || '').trim(),
      paymentMethod: body.paymentMethod || 'EVC Plus',
      amount: consultant?.fee ?? body.amount ?? 35,
      status: 'La Xaqiijiyay',
      createdAt: new Date().toISOString(),
    };

    store.bookings.unshift(newBooking);
    saveStore(store);
    res.status(201).json(newBooking);
  });

  // Admin: Update booking status
  app.patch('/api/bookings/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    const idx = store.bookings.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Ballanta lama helin.' });
      return;
    }
    const { status } = req.body as { status?: Booking['status'] };
    if (status && ['La Xaqiijiyay', 'La Dhammeeyay', 'La Baajiyay'].includes(status)) {
      store.bookings[idx].status = status;
      saveStore(store);
    }
    res.json(store.bookings[idx]);
  });

  app.delete('/api/bookings/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    store.bookings = store.bookings.filter((b) => b.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Public: Enroll in courses (Checkout)
  app.post('/api/enrollments', (req, res) => {
    const store = ensureStore();
    const { studentName, studentEmail, studentPhone, courseIds, paymentMethod } = req.body as {
      studentName?: string;
      studentEmail?: string;
      studentPhone?: string;
      courseIds?: string[];
      paymentMethod?: Enrollment['paymentMethod'];
    };

    if (!studentName || !studentEmail || !studentPhone || !Array.isArray(courseIds) || courseIds.length === 0) {
      res.status(400).json({ error: 'Xogta ardayga ama koorsooyinka la dooranayo waa qabyo.' });
      return;
    }

    const created: Enrollment[] = [];
    for (const cid of courseIds) {
      const course = store.courses.find((c) => c.id === cid);
      if (!course) continue;
      const alreadyEnrolled = store.enrollments.find(
        (e) => e.courseId === cid && e.studentEmail.toLowerCase() === studentEmail.trim().toLowerCase()
      );
      if (alreadyEnrolled) {
        created.push(alreadyEnrolled);
        continue;
      }
      const newEnrollment: Enrollment = {
        id: `enr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        studentName: studentName.trim(),
        studentEmail: studentEmail.trim(),
        studentPhone: studentPhone.trim(),
        courseId: course.id,
        courseTitle: course.title,
        paymentMethod: paymentMethod || 'EVC Plus',
        amountPaid: course.price,
        completedLessonIds: [],
        enrolledAt: new Date().toISOString(),
      };
      course.studentsCount += 1;
      store.enrollments.unshift(newEnrollment);
      created.push(newEnrollment);
    }

    saveStore(store);
    res.status(201).json(created);
  });

  // Student progress & quiz completion update
  app.patch('/api/enrollments/:id/progress', (req, res) => {
    const store = ensureStore();
    const enrollment = store.enrollments.find((e) => e.id === req.params.id);
    if (!enrollment) {
      res.status(404).json({ error: 'Diiwaanka ardayga lama helin.' });
      return;
    }
    const { lessonId, completed, quizScore, quizTotal, quizPassed } = req.body as {
      lessonId?: string;
      completed?: boolean;
      quizScore?: number;
      quizTotal?: number;
      quizPassed?: boolean;
    };

    if (lessonId) {
      const set = new Set(enrollment.completedLessonIds);
      if (completed === false) {
        set.delete(lessonId);
      } else {
        set.add(lessonId);
      }
      enrollment.completedLessonIds = Array.from(set);
    }

    if (typeof quizScore === 'number' && typeof quizTotal === 'number') {
      enrollment.quizScore = quizScore;
      enrollment.quizTotal = quizTotal;
      enrollment.quizPassed = Boolean(quizPassed);
    }

    const course = store.courses.find((c) => c.id === enrollment.courseId);
    const allLessonsDone =
      course && course.lessons.length > 0 && enrollment.completedLessonIds.length >= course.lessons.length;
    const quizOk = !course?.quizzes?.length || Boolean(enrollment.quizPassed);

    if (allLessonsDone && quizOk && !enrollment.certificateId) {
      enrollment.certificateId = `CERT-KHY-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      enrollment.certificateIssuedAt = new Date().toISOString();
    }

    saveStore(store);
    res.json(enrollment);
  });

  // Admin: Manage student progress or directly issue / revoke certificates
  app.patch('/api/admin/enrollments/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    const enrollment = store.enrollments.find((e) => e.id === req.params.id);
    if (!enrollment) {
      res.status(404).json({ error: 'Diiwaanka ardayga lama helin.' });
      return;
    }
    const { action, completedLessonIds } = req.body as {
      action?: 'issue_certificate' | 'revoke_certificate' | 'complete_all';
      completedLessonIds?: string[];
    };

    const course = store.courses.find((c) => c.id === enrollment.courseId);

    if (Array.isArray(completedLessonIds)) {
      enrollment.completedLessonIds = completedLessonIds;
    }

    if (action === 'complete_all' && course) {
      enrollment.completedLessonIds = course.lessons.map((l) => l.id);
      if (course.quizzes && course.quizzes.length > 0) {
        enrollment.quizScore = course.quizzes.length;
        enrollment.quizTotal = course.quizzes.length;
        enrollment.quizPassed = true;
      }
    }

    if (action === 'issue_certificate' || action === 'complete_all') {
      if (!enrollment.certificateId) {
        enrollment.certificateId = `CERT-KHY-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      }
      enrollment.certificateIssuedAt = enrollment.certificateIssuedAt || new Date().toISOString();
    } else if (action === 'revoke_certificate') {
      delete enrollment.certificateId;
      delete enrollment.certificateIssuedAt;
    }

    saveStore(store);
    res.json(enrollment);
  });

  // Public: PDF Store purchase
  app.post('/api/pdf-purchases', (req, res) => {
    const store = ensureStore();
    const { resourceId, buyerName, buyerEmail, buyerPhone, paymentMethod } = req.body as {
      resourceId?: string;
      buyerName?: string;
      buyerEmail?: string;
      buyerPhone?: string;
      paymentMethod?: PdfPurchase['paymentMethod'];
    };

    if (!resourceId || !buyerName || !buyerEmail || !buyerPhone) {
      res.status(400).json({ error: 'Fadlan buuxi xogtaada si aad u soo dejiso buugga PDF-ka.' });
      return;
    }

    const resource = store.pdfResources.find((r) => r.id === resourceId);
    if (!resource) {
      res.status(404).json({ error: 'Buugga PDF-ka lama helin.' });
      return;
    }

    const purchase: PdfPurchase = {
      id: `pdf-ord-${Date.now()}`,
      resourceId: resource.id,
      resourceTitle: resource.title,
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      buyerPhone: buyerPhone.trim(),
      paymentMethod: paymentMethod || 'EVC Plus',
      amountPaid: resource.price,
      purchasedAt: new Date().toISOString(),
    };

    store.pdfPurchases.unshift(purchase);
    saveStore(store);
    res.status(201).json(purchase);
  });

  // Public: Contact message
  app.post('/api/messages', (req, res) => {
    const store = ensureStore();
    const { name, email, message } = req.body as Partial<ContactMessage>;
    if (!name || !email || !message) {
      res.status(400).json({ error: 'Fadlan buuxi magaca, email-ka, iyo fariinta.' });
      return;
    }

    const msg: ContactMessage = {
      id: `msg-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };
    store.contactMessages.unshift(msg);
    saveStore(store);
    res.status(201).json(msg);
  });

  app.delete('/api/messages/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    store.contactMessages = store.contactMessages.filter((m) => m.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Admin: Courses CRUD
  app.post('/api/courses', requireAdmin, (req, res) => {
    const store = ensureStore();
    const body = req.body as Partial<Course>;
    if (!body.title || !body.category || !body.instructor || body.price === undefined) {
      res.status(400).json({ error: 'Fadlan buuxi cinwaanka, qaybta, macallinka, iyo qiimaha.' });
      return;
    }
    const newCourse: Course = {
      id: `course-${Date.now()}`,
      title: body.title.trim(),
      category: body.category.trim(),
      level: body.level === 'Advanced' ? 'Advanced' : 'Beginner',
      instructor: body.instructor.trim(),
      duration: body.duration?.trim() || `${body.lessons?.length || 1} Cashar`,
      price: Math.max(0, Number(body.price) || 0),
      rating: 5.0,
      studentsCount: 0,
      image:
        body.image !== undefined
          ? sanitizeUrl(body.image)
          : '/src/assets/images/course_soil_hydrology_1796791165685.jpg',
      previewVideoUrl: sanitizeUrl(body.previewVideoUrl),
      previewRemoved: Boolean(body.previewRemoved),
      description:
        body.description?.trim() ||
        'Koorso casri ah oo loogu talagalay horumarinta xirfadda beeraha iyo tiknoolajiyadda.',
      outcomes:
        body.outcomes && body.outcomes.length > 0
          ? body.outcomes
          : ['Fahamka aasaasiga ah ee tiknoolajiyadda beeraha'],
      lessons:
        body.lessons && body.lessons.length > 0
          ? body.lessons.map((l, idx) => ({
              ...l,
              id: l.id || `l-${Date.now()}-${idx}`,
              videoUrl: sanitizeUrl(l.videoUrl),
              resourceUrl: sanitizeUrl(l.resourceUrl),
            }))
          : [
              {
                id: `l-${Date.now()}-1`,
                moduleTitle: 'Module 1: Hordhac',
                title: 'Hordhaca Koorsada iyo Qalabka',
                duration: '15:00',
                isPreview: true,
                summary: 'Sharaxaad kooban oo ku saabsan waxa aad koorsadan ku baran doonto.',
                keyTakeaways: ['Qorshaha barashada', 'Diyaarinta qalabka'],
                pdfTitle: 'Buugga Ardayga (PDF)',
              },
            ],
      quizzes: Array.isArray(body.quizzes) ? body.quizzes : [],
      reviews: [],
      featured: Boolean(body.featured),
    };
    store.courses.unshift(newCourse);
    saveStore(store);
    res.status(201).json(newCourse);
  });

  app.patch('/api/courses/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    const idx = store.courses.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Koorsada lama helin.' });
      return;
    }
    const existing = store.courses[idx];
    const body = req.body as Partial<Course>;
    const updated: Course = {
      ...existing,
      ...body,
      id: existing.id,
      title: body.title?.trim() || existing.title,
      category: body.category?.trim() || existing.category,
      instructor: body.instructor?.trim() || existing.instructor,
      duration: body.duration?.trim() || existing.duration,
      price: body.price !== undefined ? Math.max(0, Number(body.price)) : existing.price,
      image: body.image !== undefined ? sanitizeUrl(body.image) : existing.image,
      previewVideoUrl:
        body.previewVideoUrl !== undefined
          ? sanitizeUrl(body.previewVideoUrl)
          : existing.previewVideoUrl,
      previewRemoved:
        body.previewRemoved !== undefined ? Boolean(body.previewRemoved) : existing.previewRemoved,
      lessons: Array.isArray(body.lessons)
        ? body.lessons.map((l, i) => ({
            ...l,
            id: l.id || `l-${Date.now()}-${i}`,
            videoUrl: sanitizeUrl(l.videoUrl),
            resourceUrl: sanitizeUrl(l.resourceUrl),
          }))
        : existing.lessons,
      quizzes: Array.isArray(body.quizzes) ? body.quizzes : existing.quizzes,
    };
    store.courses[idx] = updated;
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/courses/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    store.courses = store.courses.filter((c) => c.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Admin: PDF Store CRUD
  app.post('/api/pdfs', requireAdmin, (req, res) => {
    const store = ensureStore();
    const body = req.body as Partial<PdfResource>;
    if (!body.title || body.price === undefined) {
      res.status(400).json({ error: 'Fadlan buuxi cinwaanka buugga PDF-ka iyo qiimaha.' });
      return;
    }
    const newPdf: PdfResource = {
      id: `pdf-${Date.now()}`,
      title: body.title.trim(),
      subtitle: body.subtitle?.trim() || 'Hage Farsamo · Khayre Institute',
      category: body.category?.trim() || 'Agri-Guide',
      pages: Math.max(1, Number(body.pages) || 24),
      price: Math.max(0, Number(body.price) || 0),
      image: body.image !== undefined ? sanitizeUrl(body.image) : '',
      fileUrl: sanitizeUrl(body.fileUrl),
      fileName: body.fileName?.trim() || '',
      previewVideoUrl: sanitizeUrl(body.previewVideoUrl),
      description:
        body.description?.trim() ||
        'Buug farsamo oo PDF ah oo loogu talagalay beeralayda iyo ardayda Khayre Institute.',
      highlights:
        body.highlights && body.highlights.length > 0
          ? body.highlights
          : ['Tilmaamo wax-ku-ool ah oo beeraha', 'Xisaabaad iyo shaxda tacabka'],
    };
    store.pdfResources.unshift(newPdf);
    saveStore(store);
    res.status(201).json(newPdf);
  });

  app.patch('/api/pdfs/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    const idx = store.pdfResources.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Buugga PDF-ka lama helin.' });
      return;
    }
    const existing = store.pdfResources[idx];
    const body = req.body as Partial<PdfResource>;
    const updated: PdfResource = {
      ...existing,
      ...body,
      id: existing.id,
      title: body.title?.trim() || existing.title,
      subtitle: body.subtitle !== undefined ? body.subtitle.trim() : existing.subtitle,
      category: body.category?.trim() || existing.category,
      pages: body.pages !== undefined ? Math.max(1, Number(body.pages)) : existing.pages,
      price: body.price !== undefined ? Math.max(0, Number(body.price)) : existing.price,
      image: body.image !== undefined ? sanitizeUrl(body.image) : existing.image,
      fileUrl: body.fileUrl !== undefined ? sanitizeUrl(body.fileUrl) : existing.fileUrl,
      previewVideoUrl:
        body.previewVideoUrl !== undefined
          ? sanitizeUrl(body.previewVideoUrl)
          : existing.previewVideoUrl,
    };
    store.pdfResources[idx] = updated;
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/pdfs/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    store.pdfResources = store.pdfResources.filter((p) => p.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Admin: Consultants CRUD
  app.post('/api/consultants', requireAdmin, (req, res) => {
    const store = ensureStore();
    const body = req.body as Partial<Consultant>;
    if (!body.name || !body.specialty) {
      res.status(400).json({ error: 'Fadlan buuxi magaca la-taliyaha iyo takhasuskiisa.' });
      return;
    }
    const newConsultant: Consultant = {
      id: `cons-${Date.now()}`,
      name: body.name.trim(),
      specialty: body.specialty.trim(),
      experienceYears: Math.max(1, Number(body.experienceYears) || 5),
      fee: Math.max(0, Number(body.fee) || 35),
      location: body.location?.trim() || 'Garowe, Puntland, Somalia (Toos / Online)',
      image:
        body.image !== undefined
          ? sanitizeUrl(body.image)
          : '/src/assets/images/consultant_eng_axmed_1796791165882.jpg',
      bio:
        body.bio?.trim() ||
        'Khabiir beeraha ah oo bixiya la-talin xirfadeysan oo online ah iyo mid toos ah.',
      availableDays:
        body.availableDays && body.availableDays.length > 0
          ? body.availableDays
          : ['Sabti', 'Axad', 'Isniin', 'Arbaco'],
    };
    store.consultants.unshift(newConsultant);
    saveStore(store);
    res.status(201).json(newConsultant);
  });

  app.patch('/api/consultants/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    const idx = store.consultants.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'La-taliyaha lama helin.' });
      return;
    }
    const existing = store.consultants[idx];
    const body = req.body as Partial<Consultant>;
    const updated: Consultant = {
      ...existing,
      ...body,
      id: existing.id,
      name: body.name?.trim() || existing.name,
      specialty: body.specialty?.trim() || existing.specialty,
      experienceYears:
        body.experienceYears !== undefined
          ? Math.max(1, Number(body.experienceYears))
          : existing.experienceYears,
      fee: body.fee !== undefined ? Math.max(0, Number(body.fee)) : existing.fee,
      image: body.image !== undefined ? sanitizeUrl(body.image) : existing.image,
    };
    store.consultants[idx] = updated;
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/consultants/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    store.consultants = store.consultants.filter((c) => c.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Admin: Projects CRUD
  app.post('/api/projects', requireAdmin, (req, res) => {
    const store = ensureStore();
    const body = req.body as Partial<Project>;
    if (!body.title || !body.category || !body.location || !body.year) {
      res.status(400).json({ error: 'Fadlan buuxi cinwaanka, qaybta, goobta, iyo sanadka mashruuca.' });
      return;
    }
    const img = sanitizeUrl(body.image) || '/src/assets/images/project_drip_irrigation_1796791165578.jpg';
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      title: body.title.trim(),
      category: body.category.trim(),
      location: body.location.trim(),
      year: body.year.trim(),
      impactMetric: body.impactMetric?.trim() || '+80% Wax-soo-saar',
      image: img,
      galleryImages: [img],
      summary: body.summary?.trim() || 'Mashruuc cusub oo laga fuliyay horumarinta beeraha.',
      challenges: body.challenges?.trim() || 'Caqabadaha waraabka iyo tayada ciidda.',
      solution: body.solution?.trim() || 'Adeegsiga tiknoolajiyadda casriga ah ee Khayre Institute.',
      results:
        body.results && body.results.length > 0
          ? body.results
          : ['Kordhinta wax-soo-saarka beeralayda', 'Kaydinta biyaha iyo tamarta'],
      featured: Boolean(body.featured),
    };
    store.projects.unshift(newProject);
    saveStore(store);
    res.status(201).json(newProject);
  });

  app.patch('/api/projects/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    const idx = store.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Mashruuca lama helin.' });
      return;
    }
    const existing = store.projects[idx];
    const body = req.body as Partial<Project>;
    const img = body.image !== undefined ? sanitizeUrl(body.image) || existing.image : existing.image;
    const updated: Project = {
      ...existing,
      ...body,
      id: existing.id,
      title: body.title?.trim() || existing.title,
      category: body.category?.trim() || existing.category,
      location: body.location?.trim() || existing.location,
      year: body.year?.trim() || existing.year,
      impactMetric: body.impactMetric?.trim() || existing.impactMetric,
      image: img,
      galleryImages: [img, ...existing.galleryImages.slice(1)],
      summary: body.summary?.trim() || existing.summary,
      challenges: body.challenges?.trim() || existing.challenges,
      solution: body.solution?.trim() || existing.solution,
      results: Array.isArray(body.results) && body.results.length > 0 ? body.results : existing.results,
    };
    store.projects[idx] = updated;
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/projects/:id', requireAdmin, (req, res) => {
    const store = ensureStore();
    store.projects = store.projects.filter((p) => p.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Explicit 404 for unmatched API calls
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Clean JSON error handler for body-parser/runtime errors
  app.use((err: { status?: number; type?: string; message?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (err?.type === 'entity.too.large' || err?.status === 413) {
      res.status(413).json({
        error: 'Cabirka xogta ama faylku waa weyn yahay. Fadlan soo koob ama isticmaal link dibadda ah.',
      });
      return;
    }
    if (err instanceof SyntaxError) {
      res.status(400).json({ error: 'Xogta la soo diray qaabkeedu ma saxna.' });
      return;
    }
    res.status(err?.status || 500).json({
      error: 'Cilad farsamo ayaa ka dhacday server-ka.',
    });
  });

  return app;
}
