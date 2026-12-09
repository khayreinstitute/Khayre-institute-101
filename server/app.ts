import crypto from 'crypto';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import dotenv from 'dotenv';
import { DEFAULT_SITE_SETTINGS, INITIAL_STORE_DATA } from '../src/data/seedData.ts';
import type {
  AdminPermission,
  AdminRole,
  AdminStorePayload,
  AdminUserRecord,
  AuditLogEntry,
  Booking,
  Consultant,
  ContactMessage,
  Course,
  Enrollment,
  PaymentMethod,
  PaymentStatus,
  PaymentTransaction,
  PdfPurchase,
  PdfResource,
  Project,
  PublicAdminUser,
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

export const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  'Super Admin': [
    'dashboard',
    'students',
    'courses',
    'ebooks',
    'finance',
    'consultations',
    'projects',
    'certificates',
    'cms',
    'messages',
    'reports',
    'settings',
  ],
  Admin: [
    'dashboard',
    'students',
    'courses',
    'ebooks',
    'finance',
    'consultations',
    'projects',
    'certificates',
    'cms',
    'messages',
    'reports',
    'settings',
  ],
  'Course Manager': ['dashboard', 'courses', 'ebooks', 'certificates', 'reports'],
  'Finance Manager': ['dashboard', 'finance', 'reports', 'ebooks', 'consultations'],
  'Consultant Manager': ['dashboard', 'consultations', 'messages'],
  'Content Manager': ['dashboard', 'cms', 'projects', 'courses', 'messages'],
  'Student Support': ['dashboard', 'students', 'certificates', 'messages', 'consultations'],
};

interface TokenPayload {
  uid: string;
  u: string;
  role: AdminRole;
  iat: number;
  exp: number;
}

interface AdminRequest extends Request {
  adminSession?: {
    userId: string;
    username: string;
    role: AdminRole;
    permissions: AdminPermission[];
  };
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

const VALID_ROLES: AdminRole[] = [
  'Super Admin',
  'Admin',
  'Course Manager',
  'Finance Manager',
  'Consultant Manager',
  'Content Manager',
  'Student Support',
];

const VALID_PAYMENT_METHODS: PaymentMethod[] = [
  'EVC Plus',
  'Zaad',
  'Sahal',
  'E-Dahab',
  'Mastercard / Visa',
];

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

// Pure Node RFC 6238 Base32 + TOTP helpers (zero external dependencies)
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function generateBase32Secret(bytes = 20): string {
  const buf = crypto.randomBytes(bytes);
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < buf.length; i++) {
    value = (value << 8) | buf[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

function decodeBase32(input: string): Buffer {
  const cleaned = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (let i = 0; i < cleaned.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function computeTotpCode(secretBase32: string, counter: number): string {
  const key = decodeBase32(secretBase32);
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac('sha1', key).update(msg).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binary % 1000000).padStart(6, '0');
}

function verifyTotp(secretBase32: string, code: string): boolean {
  const cleanCode = code.replace(/\s+/g, '').trim();
  if (!/^\d{6}$/.test(cleanCode)) return false;
  const step = Math.floor(Date.now() / 1000 / 30);
  for (let delta = -1; delta <= 1; delta++) {
    const expected = computeTotpCode(secretBase32, step + delta);
    if (safeStringEqual(cleanCode, expected)) {
      return true;
    }
  }
  return false;
}

function signTokenPayload(encodedPayload: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(encodedPayload).digest('base64url');
}

function issueAdminToken(userId: string, username: string, role: AdminRole): string {
  const now = Date.now();
  const payload: TokenPayload = {
    uid: userId,
    u: username,
    role,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = signTokenPayload(encoded);
  return `${encoded}.${sig}`;
}

function decodeToken(token: string | undefined): TokenPayload | null {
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
    if (!decoded.u || !decoded.uid || typeof decoded.exp !== 'number') return null;
    if (Date.now() > decoded.exp) return null;
    const role: AdminRole = VALID_ROLES.includes(decoded.role as AdminRole)
      ? (decoded.role as AdminRole)
      : 'Super Admin';
    return {
      uid: decoded.uid,
      u: decoded.u,
      role,
      iat: decoded.iat || Date.now(),
      exp: decoded.exp,
    };
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice(7).trim();
}

function getEnvSuperAdmin(): { username: string; password: string } | null {
  const username = (process.env.ADMIN_USERNAME || '').trim();
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  if (username && password) return { username, password };
  return null;
}

function isAdminConfigured(store: StoreData): boolean {
  if (getEnvSuperAdmin()) return true;
  if (store.adminUsers && store.adminUsers.some((u) => u.active)) return true;
  return Boolean(store.adminAuth?.username && store.adminAuth?.passwordHash);
}

function syncLegacyAdminAuthToUsers(store: StoreData): void {
  if (!store.adminUsers) store.adminUsers = [];
  if (store.adminUsers.length === 0 && store.adminAuth?.username && store.adminAuth?.passwordHash) {
    store.adminUsers.push({
      id: 'usr-primary-admin',
      name: 'Maamulaha Guud',
      username: store.adminAuth.username,
      email: store.siteSettings?.email || 'admin@khayreinstitute.so',
      role: 'Super Admin',
      passwordHash: store.adminAuth.passwordHash,
      active: true,
      twoFactorEnabled: false,
      createdAt: store.adminAuth.updatedAt || new Date().toISOString(),
    });
  }
}

function syncTransactions(store: StoreData): void {
  if (!store.transactions) store.transactions = [];
  const existingKeys = new Set(store.transactions.map((t) => `${t.type}:${t.itemId}`));

  for (const enr of store.enrollments) {
    if (!existingKeys.has(`Course:${enr.id}`)) {
      store.transactions.push({
        id: `tx-${enr.id}`,
        referenceCode: `KHY-CRS-${enr.id.slice(-4).toUpperCase()}`,
        type: 'Course',
        itemId: enr.id,
        itemTitle: enr.courseTitle,
        customerName: enr.studentName,
        customerEmail: enr.studentEmail,
        customerPhone: enr.studentPhone,
        paymentMethod: enr.paymentMethod,
        amount: enr.amountPaid,
        status: enr.paymentStatus || 'Paid',
        verifiedBy: 'System',
        createdAt: enr.enrolledAt,
        updatedAt: enr.enrolledAt,
      });
    }
  }

  for (const p of store.pdfPurchases) {
    if (!existingKeys.has(`E-Book:${p.id}`)) {
      store.transactions.push({
        id: `tx-${p.id}`,
        referenceCode: `KHY-PDF-${p.id.slice(-4).toUpperCase()}`,
        type: 'E-Book',
        itemId: p.id,
        itemTitle: p.resourceTitle,
        customerName: p.buyerName,
        customerEmail: p.buyerEmail,
        customerPhone: p.buyerPhone,
        paymentMethod: p.paymentMethod,
        amount: p.amountPaid,
        status: p.paymentStatus || 'Paid',
        verifiedBy: 'System',
        createdAt: p.purchasedAt,
        updatedAt: p.purchasedAt,
      });
    }
  }

  for (const bk of store.bookings) {
    if (!existingKeys.has(`Consultation:${bk.id}`)) {
      store.transactions.push({
        id: `tx-${bk.id}`,
        referenceCode: bk.referenceCode,
        type: 'Consultation',
        itemId: bk.id,
        itemTitle: `La-talin · ${bk.consultantName}`,
        customerName: bk.clientName,
        customerEmail: bk.clientEmail,
        customerPhone: bk.clientPhone,
        paymentMethod: bk.paymentMethod,
        amount: bk.amount,
        status: bk.paymentStatus || (bk.status === 'La Baajiyay' ? 'Refunded' : 'Paid'),
        verifiedBy: 'System',
        createdAt: bk.createdAt,
        updatedAt: bk.createdAt,
      });
    }
  }

  store.transactions.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function normalizeStore(parsed: Partial<StoreData>): StoreData {
  const store: StoreData = {
    courses:
      parsed.courses && parsed.courses.length > 0
        ? parsed.courses.map((c) => ({
            ...c,
            published: c.published !== false,
            discountPercent: c.discountPercent ?? 0,
          }))
        : INITIAL_STORE_DATA.courses,
    projects:
      parsed.projects && parsed.projects.length > 0 ? parsed.projects : INITIAL_STORE_DATA.projects,
    consultants:
      parsed.consultants && parsed.consultants.length > 0
        ? parsed.consultants
        : INITIAL_STORE_DATA.consultants,
    bookings: (parsed.bookings ?? INITIAL_STORE_DATA.bookings).map((b) => ({
      ...b,
      paymentStatus: b.paymentStatus || (b.status === 'La Baajiyay' ? 'Refunded' : 'Paid'),
    })),
    enrollments: (parsed.enrollments ?? INITIAL_STORE_DATA.enrollments).map((e) => ({
      ...e,
      paymentStatus: e.paymentStatus || 'Paid',
    })),
    pdfResources:
      parsed.pdfResources && parsed.pdfResources.length > 0
        ? parsed.pdfResources
        : INITIAL_STORE_DATA.pdfResources,
    pdfPurchases: (parsed.pdfPurchases ?? []).map((p) => ({
      ...p,
      paymentStatus: p.paymentStatus || 'Paid',
    })),
    transactions: parsed.transactions ?? [],
    contactMessages: (parsed.contactMessages ?? []).map((m) => ({
      ...m,
      status: m.status || 'Unread',
      inquiryType: m.inquiryType || 'General',
    })),
    siteSettings: {
      ...DEFAULT_SITE_SETTINGS,
      ...(parsed.siteSettings ?? {}),
    },
    adminAuth: parsed.adminAuth,
    adminUsers: parsed.adminUsers ?? [],
    auditLogs: parsed.auditLogs ?? [],
  };

  syncLegacyAdminAuthToUsers(store);
  syncTransactions(store);
  return store;
}

function cloneInitialStore(): StoreData {
  return normalizeStore(JSON.parse(JSON.stringify(INITIAL_STORE_DATA)) as StoreData);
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
    // Non-writable environment fallback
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
            // Ignore read-only runtime
          }
        }
        return merged;
      }
    } catch {
      // Try next candidate
    }
  }

  const fallback = cloneInitialStore();
  memoryStore = fallback;
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
  } catch {
    // Ignore read-only runtime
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
    // Preserve in-memory state cleanly
  }
}

function recordAudit(
  store: StoreData,
  actorUsername: string,
  actorRole: AdminRole,
  action: string,
  targetType: string,
  details: string,
  targetId?: string
): void {
  if (!store.auditLogs) store.auditLogs = [];
  const entry: AuditLogEntry = {
    id: `aud-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    actorUsername,
    actorRole,
    action,
    targetType,
    targetId,
    details,
    createdAt: new Date().toISOString(),
  };
  store.auditLogs.unshift(entry);
  if (store.auditLogs.length > 500) {
    store.auditLogs = store.auditLogs.slice(0, 500);
  }
}

function toPublicAdminUser(u: AdminUserRecord): PublicAdminUser {
  return {
    id: u.id,
    name: u.name,
    username: u.username,
    email: u.email,
    role: u.role,
    active: u.active,
    twoFactorEnabled: Boolean(u.twoFactorEnabled),
    createdAt: u.createdAt,
    lastLoginAt: u.lastLoginAt,
  };
}

function resolveSessionUser(store: StoreData, tokenPayload: TokenPayload): {
  id: string;
  name: string;
  username: string;
  email: string;
  role: AdminRole;
  twoFactorEnabled: boolean;
  permissions: AdminPermission[];
} | null {
  const envAdmin = getEnvSuperAdmin();
  if (tokenPayload.uid === 'env-super-admin' && envAdmin) {
    return {
      id: 'env-super-admin',
      name: 'Super Admin (Server Env)',
      username: envAdmin.username,
      email: store.siteSettings?.email || 'admin@khayreinstitute.so',
      role: 'Super Admin',
      twoFactorEnabled: false,
      permissions: ROLE_PERMISSIONS['Super Admin'],
    };
  }
  const user = (store.adminUsers || []).find(
    (u) => u.id === tokenPayload.uid || u.username.toLowerCase() === tokenPayload.u.toLowerCase()
  );
  if (!user || !user.active) return null;
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    twoFactorEnabled: Boolean(user.twoFactorEnabled),
    permissions: ROLE_PERMISSIONS[user.role] || ROLE_PERMISSIONS['Admin'],
  };
}

function requireAdmin(req: AdminRequest, res: Response, next: NextFunction): void {
  const payload = decodeToken(extractBearerToken(req));
  if (!payload) {
    res.status(401).json({ error: 'Fadlan ku gal Username/Email iyo Password-kaaga maamulka.' });
    return;
  }
  const store = ensureStore();
  const resolved = resolveSessionUser(store, payload);
  if (!resolved) {
    res.status(401).json({ error: 'Fadhiga maamulka wuu dhacay ama akoonku ma shaqaynayo.' });
    return;
  }
  req.adminSession = {
    userId: resolved.id,
    username: resolved.username,
    role: resolved.role,
    permissions: resolved.permissions,
  };
  next();
}

function requirePermission(permission: AdminPermission) {
  return (req: AdminRequest, res: Response, next: NextFunction): void => {
    requireAdmin(req, res, () => {
      if (!req.adminSession?.permissions.includes(permission)) {
        res.status(403).json({
          error: `Doorkaaga (${req.adminSession?.role}) uma fasaxna qaybtan (${permission}).`,
        });
        return;
      }
      next();
    });
  };
}

function buildPublicStore(store: StoreData): PublicStoreData {
  return {
    courses: store.courses.filter((c) => c.published !== false),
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

function sanitizeAdminStore(store: StoreData, permissions: AdminPermission[]): AdminStorePayload {
  const canSeeStudents = permissions.includes('students') || permissions.includes('certificates');
  const canSeeFinance = permissions.includes('finance');
  const canSeeConsultations = permissions.includes('consultations');
  const canSeeMessages = permissions.includes('messages');
  const canSeeSettings = permissions.includes('settings');
  const canSeeReports = permissions.includes('reports');

  return {
    courses: store.courses,
    projects: store.projects,
    consultants: store.consultants,
    bookings: canSeeConsultations || canSeeFinance || canSeeReports ? store.bookings : [],
    enrollments: canSeeStudents || canSeeFinance || canSeeReports ? store.enrollments : [],
    pdfResources: store.pdfResources,
    pdfPurchases: canSeeFinance || permissions.includes('ebooks') || canSeeReports ? store.pdfPurchases : [],
    transactions: canSeeFinance || canSeeReports ? store.transactions || [] : [],
    contactMessages: canSeeMessages ? store.contactMessages : [],
    siteSettings: store.siteSettings ?? DEFAULT_SITE_SETTINGS,
    adminUsers: canSeeSettings ? (store.adminUsers || []).map(toPublicAdminUser) : [],
    auditLogs: canSeeSettings || canSeeReports ? store.auditLogs || [] : [],
  };
}

export function createApiApp(): Express {
  const app = express();
  app.set('trust proxy', 1);

  ensureStore();

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));
  if (IS_VERCEL && fs.existsSync(BUNDLED_UPLOADS_DIR)) {
    app.use('/uploads', express.static(BUNDLED_UPLOADS_DIR, { maxAge: '7d' }));
  }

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
    (req: AdminRequest, res) => {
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

      const store = ensureStore();
      if (req.adminSession) {
        recordAudit(
          store,
          req.adminSession.username,
          req.adminSession.role,
          'UPLOAD_ASSET',
          'Media',
          `Uploaded ${safeName} (${contentType})`,
          safeName
        );
        saveStore(store);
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

  // Public catalog store (PII excluded & unpublished courses excluded)
  app.get('/api/store', (_req, res) => {
    const store = ensureStore();
    res.json(buildPublicStore(store));
  });

  // Public certificate verification endpoint (no PII exposed)
  app.get('/api/certificates/verify/:certId', (req, res) => {
    const store = ensureStore();
    const q = (req.params.certId || '').trim().toLowerCase();
    if (!q) {
      res.status(400).json({ valid: false, certificateId: '' });
      return;
    }
    const found = store.enrollments.find(
      (e) =>
        e.certificateId &&
        e.certificateId.toLowerCase() === q &&
        (e.paymentStatus || 'Paid') === 'Paid'
    );
    if (!found || !found.certificateId) {
      res.status(404).json({ valid: false, certificateId: req.params.certId });
      return;
    }
    res.json({
      valid: true,
      certificateId: found.certificateId,
      studentName: found.studentName,
      courseTitle: found.courseTitle,
      issuedAt: found.certificateIssuedAt,
      institution: 'Khayre Institute of Agri-Technology',
    });
  });

  // Admin auth status
  app.get('/api/admin/status', (req, res) => {
    const store = ensureStore();
    const payload = decodeToken(extractBearerToken(req));
    const user = payload ? resolveSessionUser(store, payload) : null;
    res.json({
      configured: isAdminConfigured(store),
      authenticated: Boolean(user),
      username: user?.username || null,
      user,
    });
  });

  // First-run Super Admin bootstrap
  app.post('/api/admin/bootstrap', (req, res) => {
    const store = ensureStore();
    if (isAdminConfigured(store)) {
      res.status(409).json({
        error: 'Akoonka Maamulka Sare hore ayaa loo dejiyay. Fadlan ku gal foomka gelitaanka.',
      });
      return;
    }
    const { name, username, email, password } = req.body as {
      name?: string;
      username?: string;
      email?: string;
      password?: string;
    };
    const cleanUser = (username || '').trim();
    const cleanPass = (password || '').trim();
    const cleanName = (name || 'Super Admin').trim();
    const cleanEmail = (email || store.siteSettings?.email || 'admin@khayreinstitute.so').trim();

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

    const now = new Date().toISOString();
    const newUser: AdminUserRecord = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      username: cleanUser,
      email: cleanEmail,
      role: 'Super Admin',
      passwordHash: hashPassword(cleanPass),
      active: true,
      twoFactorEnabled: false,
      createdAt: now,
      lastLoginAt: now,
    };

    if (!store.adminUsers) store.adminUsers = [];
    store.adminUsers.push(newUser);
    store.adminAuth = {
      username: cleanUser,
      passwordHash: newUser.passwordHash,
      updatedAt: now,
    };
    recordAudit(
      store,
      cleanUser,
      'Super Admin',
      'BOOTSTRAP_SUPER_ADMIN',
      'AdminUser',
      `Initial Super Admin account created (${cleanUser})`,
      newUser.id
    );
    saveStore(store);

    const permissions = ROLE_PERMISSIONS['Super Admin'];
    const token = issueAdminToken(newUser.id, cleanUser, 'Super Admin');
    res.status(201).json({
      token,
      username: cleanUser,
      user: { ...toPublicAdminUser(newUser), permissions },
      data: sanitizeAdminStore(store, permissions),
    });
  });

  // Admin Login (Username or Email + Password + optional TOTP 2FA)
  app.post('/api/admin/login', (req, res) => {
    const store = ensureStore();
    if (!isAdminConfigured(store)) {
      res.status(400).json({ error: 'Fadlan marka hore samee akoonka Super Admin.' });
      return;
    }
    const { username, password, totpCode } = req.body as {
      username?: string;
      password?: string;
      totpCode?: string;
    };
    const identifier = (username || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    if (!identifier || !cleanPass) {
      res.status(401).json({ error: 'Fadlan geli Username/Email iyo Password.' });
      return;
    }

    // Check env override Super Admin first
    const envAdmin = getEnvSuperAdmin();
    if (
      envAdmin &&
      safeStringEqual(identifier, envAdmin.username.toLowerCase()) &&
      safeStringEqual(cleanPass, envAdmin.password)
    ) {
      const permissions = ROLE_PERMISSIONS['Super Admin'];
      const token = issueAdminToken('env-super-admin', envAdmin.username, 'Super Admin');
      recordAudit(
        store,
        envAdmin.username,
        'Super Admin',
        'ADMIN_LOGIN',
        'Auth',
        'Signed in using environment Super Admin credentials'
      );
      saveStore(store);
      res.json({
        token,
        username: envAdmin.username,
        user: {
          id: 'env-super-admin',
          name: 'Super Admin',
          username: envAdmin.username,
          email: store.siteSettings?.email || 'admin@khayreinstitute.so',
          role: 'Super Admin' as AdminRole,
          active: true,
          twoFactorEnabled: false,
          createdAt: new Date().toISOString(),
          permissions,
        },
        data: sanitizeAdminStore(store, permissions),
      });
      return;
    }

    const matchedUser = (store.adminUsers || []).find(
      (u) =>
        u.username.toLowerCase() === identifier ||
        u.email.toLowerCase() === identifier
    );

    if (!matchedUser || !matchedUser.active || !verifyPasswordHash(cleanPass, matchedUser.passwordHash)) {
      res.status(401).json({ error: 'Username/Email ama Password waa khalad.' });
      return;
    }

    if (matchedUser.twoFactorEnabled && matchedUser.twoFactorSecret) {
      if (!totpCode) {
        res.status(200).json({ requires2FA: true });
        return;
      }
      if (!verifyTotp(matchedUser.twoFactorSecret, totpCode)) {
        res.status(401).json({ error: 'Koodhka 2FA (Authenticator) ma saxna.' });
        return;
      }
    }

    matchedUser.lastLoginAt = new Date().toISOString();
    recordAudit(
      store,
      matchedUser.username,
      matchedUser.role,
      'ADMIN_LOGIN',
      'Auth',
      `Signed in (${matchedUser.role})`,
      matchedUser.id
    );
    saveStore(store);

    const permissions = ROLE_PERMISSIONS[matchedUser.role] || ROLE_PERMISSIONS['Admin'];
    const token = issueAdminToken(matchedUser.id, matchedUser.username, matchedUser.role);
    res.json({
      token,
      username: matchedUser.username,
      user: { ...toPublicAdminUser(matchedUser), permissions },
      data: sanitizeAdminStore(store, permissions),
    });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) REVOKED_TOKENS.add(token);
    res.json({ ok: true });
  });

  app.get('/api/admin/data', requireAdmin, (req: AdminRequest, res) => {
    const store = ensureStore();
    const permissions = req.adminSession?.permissions || [];
    res.json(sanitizeAdminStore(store, permissions));
  });

  // Update own password / username
  app.patch('/api/admin/credentials', requireAdmin, (req: AdminRequest, res) => {
    const store = ensureStore();
    if (req.adminSession?.userId === 'env-super-admin') {
      res.status(400).json({
        error: 'Akoonkan waxaa laga maamulaa server environment variables.',
      });
      return;
    }
    const user = (store.adminUsers || []).find((u) => u.id === req.adminSession?.userId);
    const { currentPassword, newUsername, newPassword } = req.body as {
      currentPassword?: string;
      newUsername?: string;
      newPassword?: string;
    };
    if (!user || !currentPassword || !verifyPasswordHash(currentPassword, user.passwordHash)) {
      res.status(401).json({ error: 'Password-ka hadda jira ma saxna.' });
      return;
    }
    const nextUser = (newUsername || user.username).trim();
    if (nextUser.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(nextUser)) {
      res.status(400).json({ error: 'Username-ka cusub ma saxna.' });
      return;
    }
    const dup = (store.adminUsers || []).find(
      (u) => u.id !== user.id && u.username.toLowerCase() === nextUser.toLowerCase()
    );
    if (dup) {
      res.status(409).json({ error: 'Username-kan horay ayaa loo isticmaalay.' });
      return;
    }
    const nextPass = (newPassword || '').trim();
    if (nextPass && nextPass.length < 6) {
      res.status(400).json({ error: 'Password-ka cusub waa inuu ahaadaa ugu yaraan 6 xaraf.' });
      return;
    }

    user.username = nextUser;
    if (nextPass) user.passwordHash = hashPassword(nextPass);
    if (user.role === 'Super Admin') {
      store.adminAuth = {
        username: user.username,
        passwordHash: user.passwordHash,
        updatedAt: new Date().toISOString(),
      };
    }
    recordAudit(
      store,
      user.username,
      user.role,
      'UPDATE_OWN_CREDENTIALS',
      'AdminUser',
      'Updated login credentials',
      user.id
    );
    saveStore(store);
    const token = issueAdminToken(user.id, user.username, user.role);
    res.json({ ok: true, username: user.username, token });
  });

  // 2FA TOTP Setup / Verify / Disable
  app.post('/api/admin/2fa/setup', requireAdmin, (req: AdminRequest, res) => {
    const store = ensureStore();
    if (req.adminSession?.userId === 'env-super-admin') {
      res.status(400).json({ error: '2FA laguma xiri karo env-super-admin.' });
      return;
    }
    const user = (store.adminUsers || []).find((u) => u.id === req.adminSession?.userId);
    if (!user) {
      res.status(404).json({ error: 'Isticmaalaha lama helin.' });
      return;
    }
    const secret = generateBase32Secret(20);
    user.twoFactorSecret = secret;
    user.twoFactorEnabled = false;
    saveStore(store);
    const otpauthUri = `otpauth://totp/KhayreInstitute:${encodeURIComponent(user.username)}?secret=${secret}&issuer=Khayre%20Institute`;
    res.json({ secret, otpauthUri });
  });

  app.post('/api/admin/2fa/verify', requireAdmin, (req: AdminRequest, res) => {
    const store = ensureStore();
    const user = (store.adminUsers || []).find((u) => u.id === req.adminSession?.userId);
    const { code } = req.body as { code?: string };
    if (!user || !user.twoFactorSecret) {
      res.status(400).json({ error: 'Marka hore bilow habaynta 2FA.' });
      return;
    }
    if (!code || !verifyTotp(user.twoFactorSecret, code)) {
      res.status(400).json({ error: 'Koodhka 6-da lambar ah ma saxna.' });
      return;
    }
    user.twoFactorEnabled = true;
    recordAudit(
      store,
      user.username,
      user.role,
      'ENABLE_2FA',
      'AdminUser',
      'Enabled Two-Factor Authentication',
      user.id
    );
    saveStore(store);
    res.json({ ok: true, twoFactorEnabled: true });
  });

  app.post('/api/admin/2fa/disable', requireAdmin, (req: AdminRequest, res) => {
    const store = ensureStore();
    const user = (store.adminUsers || []).find((u) => u.id === req.adminSession?.userId);
    const { password } = req.body as { password?: string };
    if (!user || !password || !verifyPasswordHash(password, user.passwordHash)) {
      res.status(401).json({ error: 'Password-ku ma saxna.' });
      return;
    }
    user.twoFactorEnabled = false;
    delete user.twoFactorSecret;
    recordAudit(
      store,
      user.username,
      user.role,
      'DISABLE_2FA',
      'AdminUser',
      'Disabled Two-Factor Authentication',
      user.id
    );
    saveStore(store);
    res.json({ ok: true, twoFactorEnabled: false });
  });

  // RBAC Admin Users Management (Settings & Security permission)
  app.post('/api/admin/users', requirePermission('settings'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const { name, username, email, role, password } = req.body as {
      name?: string;
      username?: string;
      email?: string;
      role?: AdminRole;
      password?: string;
    };
    const cleanUser = (username || '').trim();
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim();
    const cleanPass = (password || '').trim();
    const resolvedRole: AdminRole = VALID_ROLES.includes(role as AdminRole) ? (role as AdminRole) : 'Admin';

    if (resolvedRole === 'Super Admin' && req.adminSession?.role !== 'Super Admin') {
      res.status(403).json({ error: 'Kaliya Super Admin ayaa samayn kara Super Admin kale.' });
      return;
    }
    if (!cleanName || cleanUser.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(cleanUser) || !cleanEmail.includes('@') || cleanPass.length < 6) {
      res.status(400).json({ error: 'Fadlan buuxi magaca, username, email sax ah, iyo password (min 6 xaraf).' });
      return;
    }
    if ((store.adminUsers || []).some((u) => u.username.toLowerCase() === cleanUser.toLowerCase() || u.email.toLowerCase() === cleanEmail.toLowerCase())) {
      res.status(409).json({ error: 'Username ama Email-kan horay ayuu u diiwaangashan yahay.' });
      return;
    }

    const record: AdminUserRecord = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      username: cleanUser,
      email: cleanEmail,
      role: resolvedRole,
      passwordHash: hashPassword(cleanPass),
      active: true,
      twoFactorEnabled: false,
      createdAt: new Date().toISOString(),
    };
    if (!store.adminUsers) store.adminUsers = [];
    store.adminUsers.push(record);
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'CREATE_ADMIN_USER',
      'AdminUser',
      `Created user ${record.username} (${record.role})`,
      record.id
    );
    saveStore(store);
    res.status(201).json(toPublicAdminUser(record));
  });

  app.patch('/api/admin/users/:id', requirePermission('settings'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const user = (store.adminUsers || []).find((u) => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'Akoonka lama helin.' });
      return;
    }
    const { role, active, name } = req.body as { role?: AdminRole; active?: boolean; name?: string };
    if (user.role === 'Super Admin' && req.adminSession?.role !== 'Super Admin') {
      res.status(403).json({ error: 'Kaliya Super Admin ayaa wax ka beddeli kara Super Admin.' });
      return;
    }
    const superAdmins = (store.adminUsers || []).filter((u) => u.role === 'Super Admin' && u.active);
    if (
      user.role === 'Super Admin' &&
      superAdmins.length <= 1 &&
      ((role && role !== 'Super Admin') || active === false)
    ) {
      res.status(400).json({ error: 'Ugu yaraan hal Super Admin oo shaqaynaya waa inuu jiro.' });
      return;
    }

    if (name?.trim()) user.name = name.trim();
    if (role && VALID_ROLES.includes(role)) {
      if (role === 'Super Admin' && req.adminSession?.role !== 'Super Admin') {
        res.status(403).json({ error: 'Kaliya Super Admin ayaa bixin kara doorka Super Admin.' });
        return;
      }
      user.role = role;
    }
    if (typeof active === 'boolean') user.active = active;

    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'UPDATE_ADMIN_USER',
      'AdminUser',
      `Updated ${user.username}: role=${user.role}, active=${user.active}`,
      user.id
    );
    saveStore(store);
    res.json(toPublicAdminUser(user));
  });

  app.delete('/api/admin/users/:id', requirePermission('settings'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const user = (store.adminUsers || []).find((u) => u.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'Akoonka lama helin.' });
      return;
    }
    if (user.id === req.adminSession?.userId) {
      res.status(400).json({ error: 'Ma tirtiri kartid akoonkaaga aad ku jirto.' });
      return;
    }
    if (user.role === 'Super Admin') {
      const superAdmins = (store.adminUsers || []).filter((u) => u.role === 'Super Admin' && u.active);
      if (superAdmins.length <= 1) {
        res.status(400).json({ error: 'Ma tirtiri kartid Super Admin-ka keliya ee jira.' });
        return;
      }
    }
    store.adminUsers = (store.adminUsers || []).filter((u) => u.id !== req.params.id);
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'DELETE_ADMIN_USER',
      'AdminUser',
      `Deleted admin user ${user.username}`,
      user.id
    );
    saveStore(store);
    res.json({ ok: true });
  });

  // Website CMS Settings update
  app.patch('/api/admin/settings', requirePermission('cms'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const body = req.body as Partial<SiteSettings>;
    const current = store.siteSettings ?? DEFAULT_SITE_SETTINGS;
    const nextSettings: SiteSettings = {
      ...current,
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
      aboutTitleSo: body.aboutTitleSo?.trim() || current.aboutTitleSo,
      aboutTitleEn: body.aboutTitleEn?.trim() || current.aboutTitleEn,
      aboutBodySo: body.aboutBodySo?.trim() || current.aboutBodySo,
      aboutBodyEn: body.aboutBodyEn?.trim() || current.aboutBodyEn,
      missionSo: body.missionSo?.trim() || current.missionSo,
      missionEn: body.missionEn?.trim() || current.missionEn,
      visionSo: body.visionSo?.trim() || current.visionSo,
      visionEn: body.visionEn?.trim() || current.visionEn,
      statsLearnersValue: body.statsLearnersValue?.trim() || current.statsLearnersValue,
      statsProjectsValue: body.statsProjectsValue?.trim() || current.statsProjectsValue,
      statsExpertsValue: body.statsExpertsValue?.trim() || current.statsExpertsValue,
      footerDescriptionSo: body.footerDescriptionSo?.trim() || current.footerDescriptionSo,
      footerDescriptionEn: body.footerDescriptionEn?.trim() || current.footerDescriptionEn,
      copyrightText: body.copyrightText?.trim() || current.copyrightText,
      seoTitle: body.seoTitle?.trim() || current.seoTitle,
      seoDescription: body.seoDescription?.trim() || current.seoDescription,
      enabledPaymentMethods: Array.isArray(body.enabledPaymentMethods) && body.enabledPaymentMethods.length > 0
        ? body.enabledPaymentMethods.filter((m) => VALID_PAYMENT_METHODS.includes(m))
        : current.enabledPaymentMethods,
      navShowProjects: body.navShowProjects !== undefined ? Boolean(body.navShowProjects) : current.navShowProjects,
      navShowAbout: body.navShowAbout !== undefined ? Boolean(body.navShowAbout) : current.navShowAbout,
    };
    store.siteSettings = nextSettings;
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'UPDATE_CMS',
      'SiteSettings',
      'Updated Website CMS settings & contact details'
    );
    saveStore(store);
    res.json(nextSettings);
  });

  // Payment Gateway Settings update (Settings permission)
  app.patch('/api/admin/payment-settings', requirePermission('settings'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const { enabledPaymentMethods } = req.body as { enabledPaymentMethods?: PaymentMethod[] };
    if (!Array.isArray(enabledPaymentMethods) || enabledPaymentMethods.length === 0) {
      res.status(400).json({ error: 'Ugu yaraan hal hab lacag-bixin waa inuu shaqeeyaa.' });
      return;
    }
    const filtered = enabledPaymentMethods.filter((m) => VALID_PAYMENT_METHODS.includes(m));
    store.siteSettings = {
      ...(store.siteSettings ?? DEFAULT_SITE_SETTINGS),
      enabledPaymentMethods: filtered.length > 0 ? filtered : VALID_PAYMENT_METHODS,
    };
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'UPDATE_PAYMENT_SETTINGS',
      'SiteSettings',
      `Enabled gateways: ${store.siteSettings.enabledPaymentMethods?.join(', ')}`
    );
    saveStore(store);
    res.json(store.siteSettings);
  });

  // Backup Export & Restore
  app.get('/api/admin/backup', requirePermission('settings'), (req: AdminRequest, res) => {
    const store = ensureStore();
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'EXPORT_BACKUP',
      'System',
      'Exported system JSON backup'
    );
    saveStore(store);
    const { adminAuth: _a, adminUsers: _u, ...safeData } = store;
    res.json({
      exportedAt: new Date().toISOString(),
      version: '2.0',
      data: safeData,
    });
  });

  app.post('/api/admin/backup/restore', requirePermission('settings'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const { data } = req.body as { data?: Partial<StoreData> };
    if (!data || !Array.isArray(data.courses) || !Array.isArray(data.projects)) {
      res.status(400).json({ error: 'Faylka backup-ka qaabkiisu ma saxna.' });
      return;
    }
    const restored = normalizeStore({
      ...data,
      adminAuth: store.adminAuth,
      adminUsers: store.adminUsers,
      auditLogs: store.auditLogs,
    });
    recordAudit(
      restored,
      req.adminSession!.username,
      req.adminSession!.role,
      'RESTORE_BACKUP',
      'System',
      `Restored backup (${restored.courses.length} courses, ${restored.enrollments.length} enrollments)`
    );
    saveStore(restored);
    res.json({ ok: true });
  });

  // Finance & Transactions verification & manual entry
  app.patch('/api/admin/transactions/:id', requirePermission('finance'), (req: AdminRequest, res) => {
    const store = ensureStore();
    syncTransactions(store);
    const tx = (store.transactions || []).find((t) => t.id === req.params.id);
    if (!tx) {
      res.status(404).json({ error: 'Dhaqdhaqaaqa lacagta lama helin.' });
      return;
    }
    const { status } = req.body as { status?: PaymentStatus };
    if (!status || !['Pending', 'Paid', 'Failed', 'Refunded'].includes(status)) {
      res.status(400).json({ error: 'Xaaladda lacagtu ma saxna.' });
      return;
    }

    tx.status = status;
    tx.verifiedBy = req.adminSession!.username;
    tx.updatedAt = new Date().toISOString();

    if (tx.type === 'Course') {
      const enr = store.enrollments.find((e) => e.id === tx.itemId);
      if (enr) enr.paymentStatus = status;
    } else if (tx.type === 'E-Book') {
      const pdf = store.pdfPurchases.find((p) => p.id === tx.itemId);
      if (pdf) pdf.paymentStatus = status;
    } else if (tx.type === 'Consultation') {
      const bk = store.bookings.find((b) => b.id === tx.itemId);
      if (bk) {
        bk.paymentStatus = status;
        if (status === 'Refunded') bk.status = 'La Baajiyay';
        if (status === 'Paid' && bk.status === 'La Baajiyay') bk.status = 'La Xaqiijiyay';
      }
    }

    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'UPDATE_PAYMENT_STATUS',
      'Transaction',
      `${tx.referenceCode} -> ${status} ($${tx.amount})`,
      tx.id
    );
    saveStore(store);
    res.json(tx);
  });

  app.post('/api/admin/transactions', requirePermission('finance'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const {
      type,
      itemTitle,
      customerName,
      customerEmail,
      customerPhone,
      paymentMethod,
      amount,
      status,
    } = req.body as Partial<PaymentTransaction>;

    if (!itemTitle || !customerName || !customerEmail || amount === undefined) {
      res.status(400).json({ error: 'Fadlan buuxi xogta lacag-bixinta.' });
      return;
    }
    const now = new Date().toISOString();
    const tx: PaymentTransaction = {
      id: `tx-man-${Date.now()}`,
      referenceCode: `KHY-INV-${Math.floor(1000 + Math.random() * 9000)}`,
      type: type || 'Course',
      itemId: `manual-${Date.now()}`,
      itemTitle: itemTitle.trim(),
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: (customerPhone || '').trim(),
      paymentMethod: paymentMethod || 'EVC Plus',
      amount: Math.max(0, Number(amount) || 0),
      status: status || 'Paid',
      verifiedBy: req.adminSession!.username,
      createdAt: now,
      updatedAt: now,
    };
    if (!store.transactions) store.transactions = [];
    store.transactions.unshift(tx);
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'RECORD_TRANSACTION',
      'Transaction',
      `Recorded ${tx.referenceCode} ($${tx.amount} · ${tx.status})`,
      tx.id
    );
    saveStore(store);
    res.status(201).json(tx);
  });

  // Admin: Register student directly
  app.post('/api/admin/students', requirePermission('students'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const { studentName, studentEmail, studentPhone, courseId, paymentMethod, paymentStatus } =
      req.body as {
        studentName?: string;
        studentEmail?: string;
        studentPhone?: string;
        courseId?: string;
        paymentMethod?: PaymentMethod;
        paymentStatus?: PaymentStatus;
      };

    if (!studentName || !studentEmail || !studentPhone || !courseId) {
      res.status(400).json({ error: 'Fadlan buuxi magaca ardayga, email, taleefan, iyo koorsada.' });
      return;
    }
    const course = store.courses.find((c) => c.id === courseId);
    if (!course) {
      res.status(404).json({ error: 'Koorsada lama helin.' });
      return;
    }
    const effectivePrice =
      course.discountPercent && course.discountPercent > 0
        ? Math.round(course.price * (1 - course.discountPercent / 100))
        : course.price;
    const status: PaymentStatus = paymentStatus || 'Paid';
    const now = new Date().toISOString();

    const enrollment: Enrollment = {
      id: `enr-${Date.now()}`,
      studentName: studentName.trim(),
      studentEmail: studentEmail.trim(),
      studentPhone: studentPhone.trim(),
      courseId: course.id,
      courseTitle: course.title,
      paymentMethod: paymentMethod || 'EVC Plus',
      paymentStatus: status,
      amountPaid: effectivePrice,
      completedLessonIds: [],
      enrolledAt: now,
    };

    course.studentsCount += 1;
    store.enrollments.unshift(enrollment);
    if (!store.transactions) store.transactions = [];
    store.transactions.unshift({
      id: `tx-${enrollment.id}`,
      referenceCode: `KHY-CRS-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'Course',
      itemId: enrollment.id,
      itemTitle: course.title,
      customerName: enrollment.studentName,
      customerEmail: enrollment.studentEmail,
      customerPhone: enrollment.studentPhone,
      paymentMethod: enrollment.paymentMethod,
      amount: effectivePrice,
      status,
      verifiedBy: req.adminSession!.username,
      createdAt: now,
      updatedAt: now,
    });

    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'REGISTER_STUDENT',
      'Enrollment',
      `Registered ${enrollment.studentName} in ${course.title} (${status})`,
      enrollment.id
    );
    saveStore(store);
    res.status(201).json(enrollment);
  });

  app.delete('/api/admin/enrollments/:id', requirePermission('students'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const target = store.enrollments.find((e) => e.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Diiwaanka ardayga lama helin.' });
      return;
    }
    store.enrollments = store.enrollments.filter((e) => e.id !== req.params.id);
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'DELETE_ENROLLMENT',
      'Enrollment',
      `Removed enrollment for ${target.studentName} (${target.courseTitle})`,
      target.id
    );
    saveStore(store);
    res.json({ ok: true });
  });

  // Public: Student lookup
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

  // Public: Create consultant booking
  app.post('/api/bookings', (req, res) => {
    const store = ensureStore();
    const body = req.body as Partial<Booking> & { deferPayment?: boolean };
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
    const now = new Date().toISOString();
    const payStatus: PaymentStatus = body.deferPayment ? 'Pending' : 'Paid';
    const refCode = `KHY-BK-${Math.floor(1000 + Math.random() * 9000)}`;
    const amount = consultant?.fee ?? body.amount ?? 35;

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      referenceCode: refCode,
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
      paymentStatus: payStatus,
      amount,
      status: 'La Xaqiijiyay',
      createdAt: now,
    };

    store.bookings.unshift(newBooking);
    if (!store.transactions) store.transactions = [];
    store.transactions.unshift({
      id: `tx-${newBooking.id}`,
      referenceCode: refCode,
      type: 'Consultation',
      itemId: newBooking.id,
      itemTitle: `La-talin · ${newBooking.consultantName}`,
      customerName: newBooking.clientName,
      customerEmail: newBooking.clientEmail,
      customerPhone: newBooking.clientPhone,
      paymentMethod: newBooking.paymentMethod,
      amount,
      status: payStatus,
      verifiedBy: payStatus === 'Paid' ? 'Checkout' : undefined,
      createdAt: now,
      updatedAt: now,
    });
    saveStore(store);
    res.status(201).json(newBooking);
  });

  app.patch('/api/bookings/:id', requirePermission('consultations'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const idx = store.bookings.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Ballanta lama helin.' });
      return;
    }
    const { status } = req.body as { status?: Booking['status'] };
    if (status && ['La Xaqiijiyay', 'La Dhammeeyay', 'La Baajiyay'].includes(status)) {
      store.bookings[idx].status = status;
      recordAudit(
        store,
        req.adminSession!.username,
        req.adminSession!.role,
        'UPDATE_BOOKING',
        'Booking',
        `${store.bookings[idx].referenceCode} status -> ${status}`,
        store.bookings[idx].id
      );
      saveStore(store);
    }
    res.json(store.bookings[idx]);
  });

  app.delete('/api/bookings/:id', requirePermission('consultations'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const target = store.bookings.find((b) => b.id === req.params.id);
    store.bookings = store.bookings.filter((b) => b.id !== req.params.id);
    if (target) {
      recordAudit(
        store,
        req.adminSession!.username,
        req.adminSession!.role,
        'DELETE_BOOKING',
        'Booking',
        `Deleted booking ${target.referenceCode} (${target.clientName})`,
        target.id
      );
    }
    saveStore(store);
    res.json({ ok: true });
  });

  // Public: Enroll in courses (Checkout)
  app.post('/api/enrollments', (req, res) => {
    const store = ensureStore();
    const {
      studentName,
      studentEmail,
      studentPhone,
      courseIds,
      paymentMethod,
      paymentAccount,
      deferPayment,
    } = req.body as {
      studentName?: string;
      studentEmail?: string;
      studentPhone?: string;
      courseIds?: string[];
      paymentMethod?: Enrollment['paymentMethod'];
      paymentAccount?: string;
      deferPayment?: boolean;
    };

    if (!studentName || !studentEmail || !studentPhone || !Array.isArray(courseIds) || courseIds.length === 0) {
      res.status(400).json({ error: 'Xogta ardayga ama koorsooyinka la dooranayo waa qabyo.' });
      return;
    }

    const payStatus: PaymentStatus = deferPayment ? 'Pending' : 'Paid';
    const now = new Date().toISOString();
    const created: Enrollment[] = [];
    if (!store.transactions) store.transactions = [];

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
      const pricePaid =
        course.discountPercent && course.discountPercent > 0
          ? Math.round(course.price * (1 - course.discountPercent / 100))
          : course.price;
      const newEnrollment: Enrollment = {
        id: `enr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        studentName: studentName.trim(),
        studentEmail: studentEmail.trim(),
        studentPhone: studentPhone.trim(),
        courseId: course.id,
        courseTitle: course.title,
        paymentMethod: paymentMethod || 'EVC Plus',
        paymentStatus: payStatus,
        amountPaid: pricePaid,
        completedLessonIds: [],
        enrolledAt: now,
      };
      course.studentsCount += 1;
      store.enrollments.unshift(newEnrollment);
      store.transactions.unshift({
        id: `tx-${newEnrollment.id}`,
        referenceCode: `KHY-CRS-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'Course',
        itemId: newEnrollment.id,
        itemTitle: course.title,
        customerName: newEnrollment.studentName,
        customerEmail: newEnrollment.studentEmail,
        customerPhone: newEnrollment.studentPhone,
        paymentMethod: newEnrollment.paymentMethod,
        paymentAccount: paymentAccount?.trim(),
        amount: pricePaid,
        status: payStatus,
        verifiedBy: payStatus === 'Paid' ? 'Checkout' : undefined,
        createdAt: now,
        updatedAt: now,
      });
      created.push(newEnrollment);
    }

    saveStore(store);
    res.status(201).json(created);
  });

  // Student progress & quiz completion update (verifies Paid payment status!)
  app.patch('/api/enrollments/:id/progress', (req, res) => {
    const store = ensureStore();
    const enrollment = store.enrollments.find((e) => e.id === req.params.id);
    if (!enrollment) {
      res.status(404).json({ error: 'Diiwaanka ardayga lama helin.' });
      return;
    }
    if ((enrollment.paymentStatus || 'Paid') !== 'Paid') {
      res.status(403).json({
        error: 'Lacag-bixinta koorsadan wali lama xaqiijin (Pending/Unpaid). Fadlan sug xaqiijinta maamulka.',
      });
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

  // Admin: Manage student progress or issue/revoke certificates
  app.patch('/api/admin/enrollments/:id', requirePermission('certificates'), (req: AdminRequest, res) => {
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

    if ((action === 'issue_certificate' || action === 'complete_all') && (enrollment.paymentStatus || 'Paid') !== 'Paid') {
      res.status(400).json({
        error: 'Shahaado lama bixin karo ilaa lacag-bixinta ardayga laga xaqiijiyo (Paid).',
      });
      return;
    }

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

    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      action === 'revoke_certificate' ? 'REVOKE_CERTIFICATE' : 'ISSUE_CERTIFICATE',
      'Enrollment',
      `${enrollment.studentName} · ${enrollment.courseTitle} (${enrollment.certificateId || 'no cert'})`,
      enrollment.id
    );
    saveStore(store);
    res.json(enrollment);
  });

  // Public: PDF Store purchase
  app.post('/api/pdf-purchases', (req, res) => {
    const store = ensureStore();
    const { resourceId, buyerName, buyerEmail, buyerPhone, paymentMethod, paymentAccount, deferPayment } =
      req.body as {
        resourceId?: string;
        buyerName?: string;
        buyerEmail?: string;
        buyerPhone?: string;
        paymentMethod?: PdfPurchase['paymentMethod'];
        paymentAccount?: string;
        deferPayment?: boolean;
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

    const now = new Date().toISOString();
    const payStatus: PaymentStatus = deferPayment ? 'Pending' : 'Paid';
    const purchase: PdfPurchase = {
      id: `pdf-ord-${Date.now()}`,
      resourceId: resource.id,
      resourceTitle: resource.title,
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      buyerPhone: buyerPhone.trim(),
      paymentMethod: paymentMethod || 'EVC Plus',
      paymentStatus: payStatus,
      amountPaid: resource.price,
      purchasedAt: now,
    };

    store.pdfPurchases.unshift(purchase);
    if (!store.transactions) store.transactions = [];
    store.transactions.unshift({
      id: `tx-${purchase.id}`,
      referenceCode: `KHY-PDF-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'E-Book',
      itemId: purchase.id,
      itemTitle: resource.title,
      customerName: purchase.buyerName,
      customerEmail: purchase.buyerEmail,
      customerPhone: purchase.buyerPhone,
      paymentMethod: purchase.paymentMethod,
      paymentAccount: paymentAccount?.trim(),
      amount: resource.price,
      status: payStatus,
      verifiedBy: payStatus === 'Paid' ? 'Checkout' : undefined,
      createdAt: now,
      updatedAt: now,
    });
    saveStore(store);
    res.status(201).json(purchase);
  });

  // Public: Contact message
  app.post('/api/messages', (req, res) => {
    const store = ensureStore();
    const { name, email, message, inquiryType } = req.body as Partial<ContactMessage>;
    if (!name || !email || !message) {
      res.status(400).json({ error: 'Fadlan buuxi magaca, email-ka, iyo fariinta.' });
      return;
    }

    const msg: ContactMessage = {
      id: `msg-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      inquiryType: inquiryType || 'General',
      status: 'Unread',
      createdAt: new Date().toISOString(),
    };
    store.contactMessages.unshift(msg);
    saveStore(store);
    res.status(201).json(msg);
  });

  app.patch('/api/messages/:id', requirePermission('messages'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const msg = store.contactMessages.find((m) => m.id === req.params.id);
    if (!msg) {
      res.status(404).json({ error: 'Fariinta lama helin.' });
      return;
    }
    const { status, replyNote } = req.body as Partial<ContactMessage>;
    if (status && ['Unread', 'Read', 'Resolved'].includes(status)) {
      msg.status = status;
    }
    if (replyNote !== undefined) {
      msg.replyNote = replyNote.trim();
    }
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'UPDATE_MESSAGE',
      'Message',
      `Updated message from ${msg.name} -> ${msg.status}`,
      msg.id
    );
    saveStore(store);
    res.json(msg);
  });

  app.delete('/api/messages/:id', requirePermission('messages'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const target = store.contactMessages.find((m) => m.id === req.params.id);
    store.contactMessages = store.contactMessages.filter((m) => m.id !== req.params.id);
    if (target) {
      recordAudit(
        store,
        req.adminSession!.username,
        req.adminSession!.role,
        'DELETE_MESSAGE',
        'Message',
        `Deleted inquiry from ${target.name}`,
        target.id
      );
    }
    saveStore(store);
    res.json({ ok: true });
  });

  // Admin: Courses CRUD
  app.post('/api/courses', requirePermission('courses'), (req: AdminRequest, res) => {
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
      discountPercent: Math.min(90, Math.max(0, Number(body.discountPercent) || 0)),
      published: body.published !== false,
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
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'CREATE_COURSE',
      'Course',
      `Created course "${newCourse.title}" ($${newCourse.price})`,
      newCourse.id
    );
    saveStore(store);
    res.status(201).json(newCourse);
  });

  app.patch('/api/courses/:id', requirePermission('courses'), (req: AdminRequest, res) => {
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
      discountPercent:
        body.discountPercent !== undefined
          ? Math.min(90, Math.max(0, Number(body.discountPercent) || 0))
          : existing.discountPercent,
      published: body.published !== undefined ? Boolean(body.published) : existing.published,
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
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'UPDATE_COURSE',
      'Course',
      `Updated course "${updated.title}"`,
      updated.id
    );
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/courses/:id', requirePermission('courses'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const target = store.courses.find((c) => c.id === req.params.id);
    store.courses = store.courses.filter((c) => c.id !== req.params.id);
    if (target) {
      recordAudit(
        store,
        req.adminSession!.username,
        req.adminSession!.role,
        'DELETE_COURSE',
        'Course',
        `Deleted course "${target.title}"`,
        target.id
      );
    }
    saveStore(store);
    res.json({ ok: true });
  });

  // Admin: PDF / E-Book Store CRUD
  app.post('/api/pdfs', requirePermission('ebooks'), (req: AdminRequest, res) => {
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
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'CREATE_EBOOK',
      'PdfResource',
      `Published PDF "${newPdf.title}" ($${newPdf.price})`,
      newPdf.id
    );
    saveStore(store);
    res.status(201).json(newPdf);
  });

  app.patch('/api/pdfs/:id', requirePermission('ebooks'), (req: AdminRequest, res) => {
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
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'UPDATE_EBOOK',
      'PdfResource',
      `Updated PDF "${updated.title}"`,
      updated.id
    );
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/pdfs/:id', requirePermission('ebooks'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const target = store.pdfResources.find((p) => p.id === req.params.id);
    store.pdfResources = store.pdfResources.filter((p) => p.id !== req.params.id);
    if (target) {
      recordAudit(
        store,
        req.adminSession!.username,
        req.adminSession!.role,
        'DELETE_EBOOK',
        'PdfResource',
        `Deleted PDF "${target.title}"`,
        target.id
      );
    }
    saveStore(store);
    res.json({ ok: true });
  });

  // Admin: Consultants CRUD
  app.post('/api/consultants', requirePermission('consultations'), (req: AdminRequest, res) => {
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
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'CREATE_CONSULTANT',
      'Consultant',
      `Added consultant ${newConsultant.name}`,
      newConsultant.id
    );
    saveStore(store);
    res.status(201).json(newConsultant);
  });

  app.patch('/api/consultants/:id', requirePermission('consultations'), (req: AdminRequest, res) => {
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
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'UPDATE_CONSULTANT',
      'Consultant',
      `Updated consultant ${updated.name}`,
      updated.id
    );
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/consultants/:id', requirePermission('consultations'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const target = store.consultants.find((c) => c.id === req.params.id);
    store.consultants = store.consultants.filter((c) => c.id !== req.params.id);
    if (target) {
      recordAudit(
        store,
        req.adminSession!.username,
        req.adminSession!.role,
        'DELETE_CONSULTANT',
        'Consultant',
        `Removed consultant ${target.name}`,
        target.id
      );
    }
    saveStore(store);
    res.json({ ok: true });
  });

  // Admin: Projects CRUD
  app.post('/api/projects', requirePermission('projects'), (req: AdminRequest, res) => {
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
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'CREATE_PROJECT',
      'Project',
      `Created project "${newProject.title}"`,
      newProject.id
    );
    saveStore(store);
    res.status(201).json(newProject);
  });

  app.patch('/api/projects/:id', requirePermission('projects'), (req: AdminRequest, res) => {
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
    recordAudit(
      store,
      req.adminSession!.username,
      req.adminSession!.role,
      'UPDATE_PROJECT',
      'Project',
      `Updated project "${updated.title}"`,
      updated.id
    );
    saveStore(store);
    res.json(updated);
  });

  app.delete('/api/projects/:id', requirePermission('projects'), (req: AdminRequest, res) => {
    const store = ensureStore();
    const target = store.projects.find((p) => p.id === req.params.id);
    store.projects = store.projects.filter((p) => p.id !== req.params.id);
    if (target) {
      recordAudit(
        store,
        req.adminSession!.username,
        req.adminSession!.role,
        'DELETE_PROJECT',
        'Project',
        `Deleted project "${target.title}"`,
        target.id
      );
    }
    saveStore(store);
    res.json({ ok: true });
  });

  // Explicit 404 for unmatched API calls
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Clean JSON error handler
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
