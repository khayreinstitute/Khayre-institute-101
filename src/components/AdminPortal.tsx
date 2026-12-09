import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  Printer,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/seedData';
import type {
  Booking,
  Consultant,
  Course,
  Enrollment,
  Language,
  Lesson,
  PageRoute,
  PdfResource,
  Project,
  QuizQuestion,
  SiteSettings,
  StoreData,
} from '../types';
import { ImageWithFallback } from './ImageWithFallback';

interface AdminPortalProps {
  lang: Language;
  onPublicRefresh: () => Promise<void>;
  onNavigatePublic?: (page: PageRoute) => void;
}

type AdminTab =
  | 'overview'
  | 'banner'
  | 'courses'
  | 'pdfs'
  | 'consultants'
  | 'bookings'
  | 'certificates'
  | 'projects'
  | 'security';

export function AdminPortal({ lang, onPublicRefresh, onNavigatePublic }: AdminPortalProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string | null>(null);

  // Username + Password Login / First-Run Bootstrap state
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [adminData, setAdminData] = useState<Omit<StoreData, 'adminAuth'> | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [notice, setNotice] = useState<string | null>(null);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  // Banner & Contact Settings Form
  const [bannerForm, setBannerForm] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  // Credentials Update State
  const [currentPwd, setCurrentPwd] = useState('');
  const [nextUsername, setNextUsername] = useState('');
  const [nextPwd, setNextPwd] = useState('');
  const [credStatus, setCredStatus] = useState<string | null>(null);

  // Course Builder State
  const [courseSearch, setCourseSearch] = useState('');
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState('Nidaamka Waraabka');
  const [courseLevel, setCourseLevel] = useState<'Beginner' | 'Advanced'>('Beginner');
  const [courseInstructor, setCourseInstructor] = useState('Eng. Axmed Cabdullaahi Khayre');
  const [courseDuration, setCourseDuration] = useState('4 Toddobaad · 10 Cashar');
  const [coursePrice, setCoursePrice] = useState('45');
  const [courseImage, setCourseImage] = useState(
    '/src/assets/images/course_soil_hydrology_1796791165685.jpg'
  );
  const [coursePreviewVideo, setCoursePreviewVideo] = useState('');
  const [coursePreviewRemoved, setCoursePreviewRemoved] = useState(false);
  const [courseDescription, setCourseDescription] = useState('');
  const [courseOutcomesText, setCourseOutcomesText] = useState(
    'Fahamka aasaasiga ah ee farsamada beeraha\nDabaqidda nidaamka casriga ah ee beerta'
  );
  const [courseLessons, setCourseLessons] = useState<Lesson[]>([
    {
      id: `l-${Date.now()}`,
      moduleTitle: 'Module 1: Hordhac',
      title: 'Hordhaca Koorsada',
      duration: '15:00',
      isPreview: true,
      summary: 'Sharaxaadda guud ee mowduuca koorsada.',
      keyTakeaways: ['Qorshaha koorsada'],
      videoUrl: '',
      resourceUrl: '',
      pdfTitle: '',
    },
  ]);
  const [courseQuizzes, setCourseQuizzes] = useState<QuizQuestion[]>([]);

  // PDF Builder State
  const [editingPdfId, setEditingPdfId] = useState<string | null>(null);
  const [pdfTitle, setPdfTitle] = useState('');
  const [pdfSubtitle, setPdfSubtitle] = useState('');
  const [pdfCategory, setPdfCategory] = useState('Agri-Guide');
  const [pdfPages, setPdfPages] = useState('32');
  const [pdfPrice, setPdfPrice] = useState('12');
  const [pdfCoverImage, setPdfCoverImage] = useState('');
  const [pdfFileUrl, setPdfFileUrl] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [pdfPreviewVideo, setPdfPreviewVideo] = useState('');
  const [pdfDescription, setPdfDescription] = useState('');
  const [pdfHighlightsText, setPdfHighlightsText] = useState(
    'Tilmaamo farsamo oo kooban\nJadwalka xilliyada beeraha'
  );

  // Consultant Builder State
  const [editingConsultantId, setEditingConsultantId] = useState<string | null>(null);
  const [consName, setConsName] = useState('');
  const [consSpecialty, setConsSpecialty] = useState('');
  const [consExp, setConsExp] = useState('7');
  const [consFee, setConsFee] = useState('35');
  const [consLocation, setConsLocation] = useState('Garowe, Puntland, Somalia (Toos / Online)');
  const [consImage, setConsImage] = useState(
    '/src/assets/images/consultant_eng_axmed_1796791165882.jpg'
  );
  const [consBio, setConsBio] = useState('');
  const [consDays, setConsDays] = useState('Sabti, Axad, Isniin, Arbaco');

  // Bookings & Certificates Filters
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingFilter, setBookingFilter] = useState<'ALL' | Booking['status']>('ALL');
  const [certSearch, setCertSearch] = useState('');
  const [certFilter, setCertFilter] = useState<'ALL' | 'CERTIFIED' | 'IN_PROGRESS'>('ALL');
  const [previewCertificate, setPreviewCertificate] = useState<Enrollment | null>(null);

  // Project Builder State (Create + Edit)
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState('Nidaamka Waraabka (Drip Irrigation)');
  const [projLocation, setProjLocation] = useState('Garowe, Puntland');
  const [projYear, setProjYear] = useState('2026');
  const [projMetric, setProjMetric] = useState('+85% Wax-soo-saar');
  const [projImage, setProjImage] = useState(
    '/src/assets/images/project_drip_irrigation_1796791165578.jpg'
  );
  const [projSummary, setProjSummary] = useState('');
  const [projChallenges, setProjChallenges] = useState('');
  const [projSolution, setProjSolution] = useState('');
  const [projResultsText, setProjResultsText] = useState(
    'Kordhinta wax-soo-saarka beeralayda\nKaydinta biyaha iyo tamarta'
  );

  useEffect(() => {
    let active = true;
    async function checkStatus() {
      try {
        const res = await fetch('/api/admin/status');
        if (res.ok) {
          const data = (await res.json()) as {
            configured: boolean;
            authenticated: boolean;
            username?: string | null;
          };
          if (active) {
            setConfigured(data.configured);
            if (data.username) setAdminUsername(data.username);
          }
        }
      } catch {
        // ignore
      } finally {
        if (active) setStatusLoading(false);
      }
    }
    checkStatus();
    return () => {
      active = false;
    };
  }, []);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 4500);
  };

  const authHeaders = (extra?: Record<string, string>): HeadersInit => ({
    ...(extra || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const cleanUser = usernameInput.trim();
    if (cleanUser.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(cleanUser)) {
      setAuthError('Username-ku waa inuu ahaadaa ugu yaraan 3 xaraf (xarfo, lambar, . ama _).');
      return;
    }
    if (passwordInput.trim().length < 6) {
      setAuthError('Password-ku waa inuu ka koobnaadaa ugu yaraan 6 xaraf ama lambar.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Labada Password isma waafaqsana.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, password: passwordInput.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Cilad ayaa dhacday.');
      } else {
        setToken(json.token);
        setAdminUsername(json.username);
        setNextUsername(json.username);
        setConfigured(true);
        setAdminData(json.data);
        if (json.data.siteSettings) setBannerForm(json.data.siteSettings);
        setUsernameInput('');
        setPasswordInput('');
        setConfirmPasswordInput('');
      }
    } catch {
      setAuthError('Xiriirka server-ka ayaa go’ay.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: usernameInput.trim(),
          password: passwordInput.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Username-ka ama Password-ku waa khalad.');
      } else {
        setToken(json.token);
        setAdminUsername(json.username);
        setNextUsername(json.username);
        setAdminData(json.data);
        if (json.data.siteSettings) setBannerForm(json.data.siteSettings);
        setPasswordInput('');
      }
    } catch {
      setAuthError('Xiriirka server-ka ayaa go’ay.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST', headers: authHeaders() });
    } catch {
      // ignore
    }
    setToken(null);
    setAdminData(null);
    setAdminUsername(null);
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredStatus(null);
    const res = await fetch('/api/admin/credentials', {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        currentPassword: currentPwd,
        newUsername: nextUsername,
        newPassword: nextPwd || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setCredStatus(json.error || 'Waa lagu guuldareystay cusboonaysiinta.');
    } else {
      if (json.token) setToken(json.token);
      if (json.username) setAdminUsername(json.username);
      setCurrentPwd('');
      setNextPwd('');
      setCredStatus('Username & Password si guul leh ayaa loo cusboonaysiiyay ✓');
    }
  };

  const refreshAll = async () => {
    if (!token) return;
    const res = await fetch('/api/admin/data', { headers: authHeaders() });
    if (res.ok) {
      const data = await res.json();
      setAdminData(data);
    }
    await onPublicRefresh();
  };

  const uploadBinaryFile = async (
    file: File,
    fieldKey: string
  ): Promise<{ url: string; fileName: string } | null> => {
    setUploadingField(fieldKey);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: authHeaders({
          'Content-Type': file.type || 'application/octet-stream',
          'X-Filename': encodeURIComponent(file.name),
        }),
        body: file,
      });
      const text = await res.text();
      let data: { error?: string; url?: string } = {};
      try {
        data = text ? (JSON.parse(text) as { error?: string; url?: string }) : {};
      } catch {
        data = {};
      }
      if (!res.ok) {
        if (res.status === 413) {
          flashNotice(
            'Faylku wuu ka weyn yahay xadka server-ka (4.5MB Vercel). Isticmaal sawir yar ama geli link dibadda ah.'
          );
        } else {
          flashNotice(data.error || 'Faylka lama soo gelin karin.');
        }
        return null;
      }
      if (!data.url) {
        flashNotice('Jawaabta server-ka waa khaldan tahay.');
        return null;
      }
      flashNotice(`Faylka "${file.name}" si guul leh ayaa loo kaydiyay.`);
      return { url: data.url, fileName: file.name };
    } catch {
      flashNotice('Xiriirka soo-dejinta faylka ayaa go’ay.');
      return null;
    } finally {
      setUploadingField(null);
    }
  };

  const exportCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
    const csvLines = [
      headers.join(','),
      ...rows.map((r) =>
        r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
      ),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Site Banner & Contact Submit
  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(bannerForm),
    });
    if (res.ok) {
      await refreshAll();
      flashNotice('Banner-ka iyo xogta xarunta si toos ah ayaa loogu daabacay website-ka.');
    }
  };

  // Course Helpers
  const resetCourseForm = () => {
    setEditingCourseId(null);
    setCourseTitle('');
    setCourseCategory('Nidaamka Waraabka');
    setCourseLevel('Beginner');
    setCourseInstructor('Eng. Axmed Cabdullaahi Khayre');
    setCourseDuration('4 Toddobaad · 10 Cashar');
    setCoursePrice('45');
    setCourseImage('/src/assets/images/course_soil_hydrology_1796791165685.jpg');
    setCoursePreviewVideo('');
    setCoursePreviewRemoved(false);
    setCourseDescription('');
    setCourseOutcomesText(
      'Fahamka aasaasiga ah ee farsamada beeraha\nDabaqidda nidaamka casriga ah ee beerta'
    );
    setCourseLessons([
      {
        id: `l-${Date.now()}`,
        moduleTitle: 'Module 1: Hordhac',
        title: 'Hordhaca Koorsada',
        duration: '15:00',
        isPreview: true,
        summary: 'Sharaxaadda guud ee mowduuca koorsada.',
        keyTakeaways: ['Qorshaha koorsada'],
        videoUrl: '',
        resourceUrl: '',
        pdfTitle: '',
      },
    ]);
    setCourseQuizzes([]);
  };

  const loadCourseForEdit = (c: Course) => {
    setEditingCourseId(c.id);
    setCourseTitle(c.title);
    setCourseCategory(c.category);
    setCourseLevel(c.level || 'Beginner');
    setCourseInstructor(c.instructor);
    setCourseDuration(c.duration);
    setCoursePrice(String(c.price));
    setCourseImage(c.image);
    setCoursePreviewVideo(c.previewVideoUrl || '');
    setCoursePreviewRemoved(Boolean(c.previewRemoved));
    setCourseDescription(c.description);
    setCourseOutcomesText(c.outcomes.join('\n'));
    setCourseLessons(c.lessons.length > 0 ? c.lessons : []);
    setCourseQuizzes(c.quizzes || []);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Partial<Course> = {
      title: courseTitle,
      category: courseCategory,
      level: courseLevel,
      instructor: courseInstructor,
      duration: courseDuration,
      price: Number(coursePrice) || 0,
      image: courseImage,
      previewVideoUrl: coursePreviewVideo,
      previewRemoved: coursePreviewRemoved,
      description: courseDescription,
      outcomes: courseOutcomesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      lessons: courseLessons,
      quizzes: courseQuizzes,
      featured: true,
    };
    const url = editingCourseId ? `/api/courses/${editingCourseId}` : '/api/courses';
    const method = editingCourseId ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetCourseForm();
      await refreshAll();
      flashNotice(
        editingCourseId
          ? 'Koorsada waa la cusboonaysiiyay.'
          : 'Koorso cusub (Modules, Videos & Quizzes) toos ayaa loo daabacay!'
      );
    }
  };

  const handleDeleteCourse = async (id: string) => {
    const res = await fetch(`/api/courses/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (res.ok) {
      await refreshAll();
      flashNotice('Koorsada waa la tirtiray.');
    }
  };

  // PDF Helpers
  const resetPdfForm = () => {
    setEditingPdfId(null);
    setPdfTitle('');
    setPdfSubtitle('');
    setPdfCategory('Agri-Guide');
    setPdfPages('32');
    setPdfPrice('12');
    setPdfCoverImage('');
    setPdfFileUrl('');
    setPdfFileName('');
    setPdfPreviewVideo('');
    setPdfDescription('');
    setPdfHighlightsText('Tilmaamo farsamo oo kooban\nJadwalka xilliyada beeraha');
  };

  const loadPdfForEdit = (p: PdfResource) => {
    setEditingPdfId(p.id);
    setPdfTitle(p.title);
    setPdfSubtitle(p.subtitle);
    setPdfCategory(p.category);
    setPdfPages(String(p.pages));
    setPdfPrice(String(p.price));
    setPdfCoverImage(p.image || '');
    setPdfFileUrl(p.fileUrl || '');
    setPdfFileName(p.fileName || '');
    setPdfPreviewVideo(p.previewVideoUrl || '');
    setPdfDescription(p.description);
    setPdfHighlightsText(p.highlights.join('\n'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSavePdf = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Partial<PdfResource> = {
      title: pdfTitle,
      subtitle: pdfSubtitle,
      category: pdfCategory,
      pages: Number(pdfPages) || 24,
      price: Number(pdfPrice) || 0,
      image: pdfCoverImage,
      fileUrl: pdfFileUrl,
      fileName: pdfFileName,
      previewVideoUrl: pdfPreviewVideo,
      description: pdfDescription,
      highlights: pdfHighlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const url = editingPdfId ? `/api/pdfs/${editingPdfId}` : '/api/pdfs';
    const method = editingPdfId ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetPdfForm();
      await refreshAll();
      flashNotice(
        editingPdfId
          ? 'Buugga PDF-ka waa la cusboonaysiiyay.'
          : 'Buug PDF ah oo cusub waa la geliyay dukaanka website-ka!'
      );
    }
  };

  const handleDeletePdf = async (id: string) => {
    const res = await fetch(`/api/pdfs/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (res.ok) {
      await refreshAll();
      flashNotice('Buugga PDF-ka waa la tirtiray.');
    }
  };

  // Consultant Helpers
  const resetConsultantForm = () => {
    setEditingConsultantId(null);
    setConsName('');
    setConsSpecialty('');
    setConsExp('7');
    setConsFee('35');
    setConsLocation('Garowe, Puntland, Somalia (Toos / Online)');
    setConsImage('/src/assets/images/consultant_eng_axmed_1796791165882.jpg');
    setConsBio('');
    setConsDays('Sabti, Axad, Isniin, Arbaco');
  };

  const loadConsultantForEdit = (c: Consultant) => {
    setEditingConsultantId(c.id);
    setConsName(c.name);
    setConsSpecialty(c.specialty);
    setConsExp(String(c.experienceYears));
    setConsFee(String(c.fee));
    setConsLocation(c.location);
    setConsImage(c.image || '');
    setConsBio(c.bio);
    setConsDays(c.availableDays.join(', '));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveConsultant = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Partial<Consultant> = {
      name: consName,
      specialty: consSpecialty,
      experienceYears: Number(consExp) || 5,
      fee: Number(consFee) || 35,
      location: consLocation,
      image: consImage,
      bio: consBio,
      availableDays: consDays
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const url = editingConsultantId
      ? `/api/consultants/${editingConsultantId}`
      : '/api/consultants';
    const method = editingConsultantId ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetConsultantForm();
      await refreshAll();
      flashNotice('La-taliyaha toos ayaa loogu daabacay bogga Ballansashada!');
    }
  };

  const handleDeleteConsultant = async (id: string) => {
    const res = await fetch(`/api/consultants/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (res.ok) {
      await refreshAll();
      flashNotice('La-taliyaha waa la tirtiray.');
    }
  };

  // Booking Actions
  const handleBookingStatus = async (id: string, status: Booking['status']) => {
    const res = await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await refreshAll();
      flashNotice(`Xaaladda ballanta waa loo beddelay: ${status}`);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (res.ok) {
      await refreshAll();
      flashNotice('Ballanta waa la tirtiray.');
    }
  };

  // Certificate & Progress Actions
  const handleEnrollmentAction = async (
    id: string,
    action: 'issue_certificate' | 'revoke_certificate' | 'complete_all'
  ) => {
    const res = await fetch(`/api/admin/enrollments/${id}`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      await refreshAll();
      flashNotice(
        action === 'revoke_certificate'
          ? 'Shahaadada waa laga noqday.'
          : 'Horumarka iyo Shahaadada ardayga waa la xaqiijiyay!'
      );
    }
  };

  // Projects Helpers
  const resetProjectForm = () => {
    setEditingProjectId(null);
    setProjTitle('');
    setProjCategory('Nidaamka Waraabka (Drip Irrigation)');
    setProjLocation('Garowe, Puntland');
    setProjYear('2026');
    setProjMetric('+85% Wax-soo-saar');
    setProjImage('/src/assets/images/project_drip_irrigation_1796791165578.jpg');
    setProjSummary('');
    setProjChallenges('');
    setProjSolution('');
    setProjResultsText('Kordhinta wax-soo-saarka beeralayda\nKaydinta biyaha iyo tamarta');
  };

  const loadProjectForEdit = (p: Project) => {
    setEditingProjectId(p.id);
    setProjTitle(p.title);
    setProjCategory(p.category);
    setProjLocation(p.location);
    setProjYear(p.year);
    setProjMetric(p.impactMetric);
    setProjImage(p.image);
    setProjSummary(p.summary);
    setProjChallenges(p.challenges);
    setProjSolution(p.solution);
    setProjResultsText(p.results.join('\n'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: projTitle,
      category: projCategory,
      location: projLocation,
      year: projYear,
      impactMetric: projMetric,
      image: projImage,
      summary: projSummary,
      challenges: projChallenges,
      solution: projSolution,
      results: projResultsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      featured: true,
    };
    const url = editingProjectId ? `/api/projects/${editingProjectId}` : '/api/projects';
    const method = editingProjectId ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      resetProjectForm();
      await refreshAll();
      flashNotice(
        editingProjectId
          ? 'Mashruuca waa la cusboonaysiiyay.'
          : 'Mashruuca cusub toos ayaa loogu daabacay website-ka!'
      );
    }
  };

  const handleDeleteProject = async (id: string) => {
    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (res.ok) {
      await refreshAll();
      flashNotice('Mashruuca waa la tirtiray.');
    }
  };

  const handleDeleteMessage = async (id: string) => {
    const res = await fetch(`/api/messages/${id}`, { method: 'DELETE', headers: authHeaders() });
    if (res.ok) {
      await refreshAll();
      flashNotice('Fariinta waa la tirtiray.');
    }
  };

  // Derived Dashboard Metrics
  const filteredCourses = useMemo(() => {
    const list = adminData?.courses || [];
    const q = courseSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q)
    );
  }, [adminData?.courses, courseSearch]);

  const filteredBookings = useMemo(() => {
    const list = adminData?.bookings || [];
    const q = bookingSearch.trim().toLowerCase();
    return list.filter((b) => {
      const matchStatus = bookingFilter === 'ALL' || b.status === bookingFilter;
      const matchQ =
        !q ||
        b.clientName.toLowerCase().includes(q) ||
        b.clientPhone.toLowerCase().includes(q) ||
        b.consultantName.toLowerCase().includes(q) ||
        b.referenceCode.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [adminData?.bookings, bookingSearch, bookingFilter]);

  const filteredEnrollments = useMemo(() => {
    const list = adminData?.enrollments || [];
    const q = certSearch.trim().toLowerCase();
    return list.filter((e) => {
      const matchCert =
        certFilter === 'ALL' ||
        (certFilter === 'CERTIFIED' ? Boolean(e.certificateId) : !e.certificateId);
      const matchQ =
        !q ||
        e.studentName.toLowerCase().includes(q) ||
        e.studentEmail.toLowerCase().includes(q) ||
        e.courseTitle.toLowerCase().includes(q) ||
        (e.certificateId || '').toLowerCase().includes(q);
      return matchCert && matchQ;
    });
  }, [adminData?.enrollments, certSearch, certFilter]);

  const analytics = useMemo(() => {
    if (!adminData) {
      return { totalRevenue: 0, courseRev: 0, bookingRev: 0, pdfRev: 0, certifiedCount: 0 };
    }
    const courseRev = adminData.enrollments.reduce((s, e) => s + (e.amountPaid || 0), 0);
    const pdfRev = adminData.pdfPurchases.reduce((s, p) => s + (p.amountPaid || 0), 0);
    const bookingRev = adminData.bookings
      .filter((b) => b.status !== 'La Baajiyay')
      .reduce((s, b) => s + (b.amount || 0), 0);
    const certifiedCount = adminData.enrollments.filter((e) => Boolean(e.certificateId)).length;
    return {
      totalRevenue: courseRev + pdfRev + bookingRev,
      courseRev,
      bookingRev,
      pdfRev,
      certifiedCount,
    };
  }, [adminData]);

  if (statusLoading) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
        <div className="h-64 rounded-2xl bg-white border border-[#E2EAE4] animate-pulse" />
      </div>
    );
  }

  // Professional Username + Password Login / First-Run Setup Gate
  if (!token || !adminData) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 sm:py-20">
        <div className="bg-white border border-[#E2EAE4] rounded-2xl p-8 sm:p-10 space-y-6 shadow-[0_12px_32px_-16px_rgba(16,32,22,0.14)]">
          <div className="flex items-center gap-3.5 pb-4 border-b border-[#E2EAE4]">
            <div className="w-12 h-12 rounded-xl bg-[#1B5E20] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#102016]">
                {configured
                  ? lang === 'so'
                    ? 'Gelitaanka Admin Portal'
                    : 'Admin Portal Sign In'
                  : lang === 'so'
                  ? 'Samee Username & Password'
                  : 'First-Run Admin Account Setup'}
              </h1>
              <p className="text-xs text-[#4A5D50]">
                Khayre Institute of Agri-Technology · Garowe, Puntland
              </p>
            </div>
          </div>

          <p className="text-sm text-[#4A5D50] leading-relaxed">
            {configured
              ? lang === 'so'
                ? 'Geli Username-ka iyo Password-kaaga si aad u furto maamulka buuxa ee website-ka.'
                : 'Enter your administrator username and password to open the management console.'
              : lang === 'so'
              ? 'Waa markii ugu horreysay ee aad furto Admin Portal-ka: abuur Username iyo Password adiga kuu gaar ah si aad u xafiddo maamulka.'
              : 'Create your administrator username and password to secure the portal.'}
          </p>

          <form onSubmit={configured ? handleLogin : handleBootstrap} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#102016] mb-1.5">
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#4A5D50] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="khayre_admin"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#102016] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#4A5D50] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={configured ? 'current-password' : 'new-password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Qari Password' : 'Muuji Password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5D50] hover:text-[#102016] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {!configured && (
              <div>
                <label className="block text-xs font-semibold text-[#102016] mb-1.5">
                  {lang === 'so' ? 'Ku celi Password-ka' : 'Confirm Password'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#4A5D50] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                  />
                </div>
              </div>
            )}

            {authError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {authBusy
                ? '...'
                : configured
                ? lang === 'so'
                  ? 'Gal Admin Portal'
                  : 'Sign In to Admin'
                : lang === 'so'
                ? 'Samee Username & Password oo Gal'
                : 'Create Account & Enter'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navGroups: {
    group: string;
    items: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[];
  }[] = [
    {
      group: 'Xarunta & Muuqaalka',
      items: [
        { id: 'overview', label: 'Guudmar (Dashboard)', icon: LayoutDashboard },
        { id: 'banner', label: 'Banner & Xogta Xarunta', icon: ImageIcon },
      ],
    },
    {
      group: 'Waxbarashada & Dukaanka',
      items: [
        { id: 'courses', label: 'Koorsooyinka', icon: BookOpen, count: adminData.courses.length },
        { id: 'pdfs', label: 'Buugaagta PDF & Iibka', icon: FileText, count: adminData.pdfResources.length },
      ],
    },
    {
      group: 'La-talinta & Ardayda',
      items: [
        { id: 'consultants', label: 'La-taliyayaasha', icon: UserPlus, count: adminData.consultants.length },
        { id: 'bookings', label: 'Ballamaha La-talinta', icon: Calendar, count: adminData.bookings.length },
        {
          id: 'certificates',
          label: 'Shahaado & Progress',
          icon: Award,
          count: adminData.enrollments.length,
        },
      ],
    },
    {
      group: 'Mashaariicda & Amniga',
      items: [
        { id: 'projects', label: 'Mashaariicda', icon: FolderKanban, count: adminData.projects.length },
        { id: 'security', label: 'Username, Password & Fariimo', icon: Settings },
      ],
    },
  ];

  const activeNavLabel =
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label || 'Guudmar';

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* 256px Executive Sidebar */}
        <aside className="w-full lg:w-[260px] shrink-0 bg-white border border-[#E2EAE4] rounded-2xl p-4 space-y-5">
          <div className="pb-3 border-b border-[#E2EAE4] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#2E7D32] truncate">
                @{adminUsername || 'admin'}
              </p>
              <h1 className="font-display text-lg font-bold text-[#102016]">Admin Portal</h1>
            </div>
            <ShieldCheck className="w-5 h-5 text-[#1B5E20] shrink-0" />
          </div>

          <nav className="space-y-4">
            {navGroups.map((grp) => (
              <div key={grp.group} className="space-y-1">
                <p className="px-3 text-[11px] font-semibold text-[#4A5D50]">{grp.group}</p>
                <div className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
                  {grp.items.map((t) => {
                    const Icon = t.icon;
                    const active = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#1B5E20] text-white'
                            : 'text-[#4A5D50] hover:bg-[#F8FAF9] hover:text-[#102016]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{t.label}</span>
                        </span>
                        {typeof t.count === 'number' && (
                          <span
                            className={`font-mono text-[11px] tabular-nums ${
                              active ? 'text-white/90' : 'text-[#4A5D50]'
                            }`}
                          >
                            {t.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="pt-3 border-t border-[#E2EAE4] space-y-2">
            {onNavigatePublic && (
              <button
                type="button"
                onClick={() => onNavigatePublic('home')}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] hover:bg-[#DCEEE0] rounded-lg cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Eeg Website-ka Dadweynaha</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-[#4A5D50] hover:text-red-700 border border-[#E2EAE4] rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Ka Bax Maamulka</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="flex-1 min-w-0 space-y-6 w-full">
          {/* Top Breadcrumb & Primary Action */}
          <div className="bg-white border border-[#E2EAE4] rounded-2xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-[#4A5D50]">
              <span>Admin Portal</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[#102016]">{activeNavLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('courses')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Koorso Cusub</span>
              </button>
            </div>
          </div>

          {notice && (
            <div className="bg-[#EBF5EC] border border-[#81C784] text-[#1B5E20] rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {notice}
              </span>
              <button type="button" onClick={() => setNotice(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* TAB 1: EXECUTIVE OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E2EAE4] rounded-2xl p-5 space-y-1">
                  <p className="text-xs text-[#4A5D50]">Wadarta Dakhliga Live ($)</p>
                  <p className="font-display text-3xl font-bold text-[#1B5E20] tabular-nums">
                    ${analytics.totalRevenue}
                  </p>
                  <p className="text-[11px] text-[#4A5D50] tabular-nums">
                    Koorsooyin ${analytics.courseRev} · La-talin ${analytics.bookingRev} · PDF $
                    {analytics.pdfRev}
                  </p>
                </div>

                <div className="bg-white border border-[#E2EAE4] rounded-2xl p-5 space-y-1">
                  <p className="text-xs text-[#4A5D50]">Koorsooyinka & PDF-yada</p>
                  <p className="font-display text-3xl font-bold text-[#102016] tabular-nums">
                    {adminData.courses.length + adminData.pdfResources.length}
                  </p>
                  <p className="text-[11px] text-[#4A5D50] tabular-nums">
                    {adminData.courses.length} Koorso · {adminData.pdfResources.length} Buug PDF
                  </p>
                </div>

                <div className="bg-white border border-[#E2EAE4] rounded-2xl p-5 space-y-1">
                  <p className="text-xs text-[#4A5D50]">Ballamaha & La-taliyayaasha</p>
                  <p className="font-display text-3xl font-bold text-[#102016] tabular-nums">
                    {adminData.bookings.length}
                  </p>
                  <p className="text-[11px] text-[#4A5D50] tabular-nums">
                    {adminData.consultants.length} La-taliye ·{' '}
                    {adminData.bookings.filter((b) => b.status === 'La Xaqiijiyay').length} Sugayaal
                  </p>
                </div>

                <div className="bg-white border border-[#E2EAE4] rounded-2xl p-5 space-y-1">
                  <p className="text-xs text-[#4A5D50]">Ardayda & Shahaadooyinka</p>
                  <p className="font-display text-3xl font-bold text-[#1B5E20] tabular-nums">
                    {analytics.certifiedCount} / {adminData.enrollments.length}
                  </p>
                  <p className="text-[11px] text-[#4A5D50]">
                    Shahaado la bixiyay vs Ardayda diiwaangashan
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Bookings Snapshot */}
                <div className="bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#E2EAE4] flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-[#102016]">
                      Ballamaha Ugu Dambeeyay
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-semibold text-[#1B5E20] hover:underline cursor-pointer"
                    >
                      Maamul Dhammaan →
                    </button>
                  </div>
                  <div className="divide-y divide-[#E2EAE4]">
                    {adminData.bookings.slice(0, 4).map((b) => (
                      <div key={b.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#102016] truncate">
                            {b.clientName} · <span className="font-mono text-xs">{b.clientPhone}</span>
                          </p>
                          <p className="text-xs text-[#4A5D50] truncate">
                            {b.consultantName} · {b.format}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-xs font-semibold text-[#1B5E20] tabular-nums">
                            {b.date} · {b.timeSlot}
                          </p>
                          <p className="text-[11px] text-[#4A5D50]">{b.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Certificates & Progress Snapshot */}
                <div className="bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#E2EAE4] flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-[#102016]">
                      Ardayda & Shahaadooyinka
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('certificates')}
                      className="text-xs font-semibold text-[#1B5E20] hover:underline cursor-pointer"
                    >
                      Eeg Dhammaan →
                    </button>
                  </div>
                  <div className="divide-y divide-[#E2EAE4]">
                    {adminData.enrollments.slice(0, 4).map((enr) => {
                      const course = adminData.courses.find((c) => c.id === enr.courseId);
                      const pct = Math.min(
                        100,
                        Math.round(
                          (enr.completedLessonIds.length / (course?.lessons.length || 1)) * 100
                        )
                      );
                      return (
                        <div key={enr.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#102016] truncate">
                              {enr.studentName}
                            </p>
                            <p className="text-xs text-[#4A5D50] truncate">{enr.courseTitle}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-mono text-xs font-semibold text-[#1B5E20] tabular-nums">
                              {pct}%
                            </p>
                            <p className="text-[11px] text-[#4A5D50] font-mono">
                              {enr.certificateId || 'Socda'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BANNER & SITE CONTACT SETTINGS */}
          {activeTab === 'banner' && (
            <form
              onSubmit={handleSaveBanner}
              className="bg-white border border-[#E2EAE4] rounded-2xl p-6 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2EAE4]">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#102016]">
                    Banner-ka Bogga Hore & Xogta Xarunta
                  </h2>
                  <p className="text-xs text-[#4A5D50]">
                    Cusboonaysii sawirka weyn ee hore, odhaahda, iyo xiriirka xarunta (About Us & Footer)
                  </p>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
                >
                  Kaydi oo Daabac
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-3">
                  <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#E2EAE4] bg-[#F8FAF9]">
                    <ImageWithFallback
                      src={bannerForm.heroBannerImage}
                      alt="Hero preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingField === 'hero-img' ? 'Soo gelaya...' : 'Upload Sawir Cusub'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const res = await uploadBinaryFile(file, 'hero-img');
                          if (res) {
                            setBannerForm((p) => ({ ...p, heroBannerImage: res.url }));
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setBannerForm((p) => ({
                          ...p,
                          heroBannerImage: DEFAULT_SITE_SETTINGS.heroBannerImage,
                        }))
                      }
                      className="px-3 py-2 text-xs font-medium text-[#4A5D50] border border-[#E2EAE4] rounded-lg cursor-pointer"
                    >
                      Ku celi Sawirka Asalka ah
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Odhaahda Banner-ka (Soomaali)
                    </label>
                    <input
                      type="text"
                      required
                      value={bannerForm.heroHeadlineSo}
                      onChange={(e) =>
                        setBannerForm((p) => ({ ...p, heroHeadlineSo: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Faahfaahinta Banner-ka (Soomaali)
                    </label>
                    <textarea
                      rows={2}
                      value={bannerForm.heroSubtitleSo}
                      onChange={(e) =>
                        setBannerForm((p) => ({ ...p, heroSubtitleSo: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E2EAE4]">
                    <div>
                      <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                        Goobta Xarunta (Location)
                      </label>
                      <input
                        type="text"
                        value={bannerForm.location}
                        onChange={(e) =>
                          setBannerForm((p) => ({ ...p, location: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                        Telefoonka Xiriirka
                      </label>
                      <input
                        type="text"
                        value={bannerForm.phone}
                        onChange={(e) =>
                          setBannerForm((p) => ({ ...p, phone: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A5D50] mb-1">Email</label>
                      <input
                        type="email"
                        value={bannerForm.email}
                        onChange={(e) =>
                          setBannerForm((p) => ({ ...p, email: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                        Saacadaha Shaqada
                      </label>
                      <input
                        type="text"
                        value={bannerForm.workingHours}
                        onChange={(e) =>
                          setBannerForm((p) => ({ ...p, workingHours: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* TAB 3: COURSES STUDIO */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveCourse}
                className="bg-white border border-[#E2EAE4] rounded-2xl p-6 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2EAE4]">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#102016]">
                      {editingCourseId
                        ? 'Wax ka Beddel Koorsada'
                        : 'Ku Dar Koorso Cusub (Modules, Videos, Quizzes & Prices)'}
                    </h2>
                    <p className="text-xs text-[#4A5D50]">
                      Geli sawirka banner-ka, description, qiimaha, modules, videos, quizzes, iyo khayraadka PDF
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingCourseId && (
                      <button
                        type="button"
                        onClick={resetCourseForm}
                        className="px-4 py-2 text-xs font-semibold text-[#4A5D50] border border-[#E2EAE4] rounded-lg cursor-pointer"
                      >
                        Jooji / Mid Cusub
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
                    >
                      {editingCourseId ? 'Cusboonaysii Koorsada' : 'Daabac Koorsada'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Cinwaanka Koorsada
                    </label>
                    <input
                      type="text"
                      required
                      value={courseTitle}
                      onChange={(e) => setCourseTitle(e.target.value)}
                      placeholder="Tusaale: Nidaamka Waraabka Dhibicda & Tamarta Qorraxda"
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Qiimaha ($ USD)
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={coursePrice}
                      onChange={(e) => setCoursePrice(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">Qaybta</label>
                    <input
                      type="text"
                      required
                      value={courseCategory}
                      onChange={(e) => setCourseCategory(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Macallinka
                    </label>
                    <input
                      type="text"
                      required
                      value={courseInstructor}
                      onChange={(e) => setCourseInstructor(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-[#4A5D50] mb-1">Heerka</label>
                      <select
                        value={courseLevel}
                        onChange={(e) =>
                          setCourseLevel(e.target.value === 'Advanced' ? 'Advanced' : 'Beginner')
                        }
                        className="w-full px-2.5 py-2 text-sm border border-[#E2EAE4] rounded-lg bg-white"
                      >
                        <option value="Beginner">Bilow</option>
                        <option value="Advanced">Sare</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                        Muddada
                      </label>
                      <input
                        type="text"
                        value={courseDuration}
                        onChange={(e) => setCourseDuration(e.target.value)}
                        className="w-full px-2.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                      />
                    </div>
                  </div>
                </div>

                {/* Cover Banner & Preview Video */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-4 bg-[#F8FAF9] border border-[#E2EAE4] rounded-xl">
                  <div className="space-y-2.5">
                    <label className="block text-xs font-semibold text-[#102016]">
                      Sawirka Banner-ka Koorsada (Cover)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B5E20] bg-white border border-[#C8DEC9] rounded-lg cursor-pointer">
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>
                          {uploadingField === 'course-img' ? 'Soo gelaya...' : 'Upload Sawir'}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const res = await uploadBinaryFile(f, 'course-img');
                            if (res) setCourseImage(res.url);
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setCourseImage('')}
                        className="px-3 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg cursor-pointer"
                      >
                        Ka Saar Sawirka
                      </button>
                    </div>
                    <input
                      type="text"
                      value={courseImage}
                      onChange={(e) => setCourseImage(e.target.value)}
                      placeholder="/src/assets/images/..."
                      className="w-full px-3 py-1.5 text-xs border border-[#E2EAE4] rounded-lg bg-white font-mono"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <label className="block text-xs font-semibold text-[#102016]">
                      Video-ga Hordhaca Koorsada
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B5E20] bg-white border border-[#C8DEC9] rounded-lg cursor-pointer">
                        <Video className="w-3.5 h-3.5" />
                        <span>
                          {uploadingField === 'course-prev-vid' ? 'Soo gelaya...' : 'Upload Video'}
                        </span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const res = await uploadBinaryFile(f, 'course-prev-vid');
                            if (res) {
                              setCoursePreviewVideo(res.url);
                              setCoursePreviewRemoved(false);
                            }
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setCoursePreviewVideo('');
                          setCoursePreviewRemoved((prev) => !prev);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                          coursePreviewRemoved
                            ? 'bg-red-50 text-red-700 border-red-300'
                            : 'bg-white text-red-700 border-red-200'
                        }`}
                      >
                        {coursePreviewRemoved
                          ? 'Video Hordhaca waa la Qaaday ✓'
                          : 'Ka Saar Video Hordhaca'}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={coursePreviewVideo}
                      onChange={(e) => {
                        setCoursePreviewVideo(e.target.value);
                        if (e.target.value) setCoursePreviewRemoved(false);
                      }}
                      placeholder="https://... ama /uploads/..."
                      className="w-full px-3 py-1.5 text-xs border border-[#E2EAE4] rounded-lg bg-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Sharaxaadda Koorsada (Description)
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={courseDescription}
                      onChange={(e) => setCourseDescription(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Waxa laga baranayo (sadar kasta hal qodob)
                    </label>
                    <textarea
                      rows={3}
                      value={courseOutcomesText}
                      onChange={(e) => setCourseOutcomesText(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                </div>

                {/* Modules & Videos & Lesson Resources Builder */}
                <div className="space-y-3 pt-4 border-t border-[#E2EAE4]">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-[#102016]">
                      Modules, Videos & Khayraadka Casharrada
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setCourseLessons((prev) => [
                          ...prev,
                          {
                            id: `l-${Date.now()}-${prev.length + 1}`,
                            moduleTitle: `Module ${prev.length + 1}`,
                            title: '',
                            duration: '18:00',
                            summary: '',
                            keyTakeaways: [],
                            videoUrl: '',
                            resourceUrl: '',
                            pdfTitle: '',
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Ku dar Module / Cashar</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {courseLessons.map((lesson, idx) => (
                      <div
                        key={lesson.id}
                        className="p-4 bg-[#F8FAF9] border border-[#E2EAE4] rounded-xl space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[#1B5E20]">
                            Casharka #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setCourseLessons((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-xs text-red-700 hover:underline cursor-pointer"
                          >
                            Ka saar
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            type="text"
                            value={lesson.moduleTitle || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCourseLessons((prev) =>
                                prev.map((l, i) => (i === idx ? { ...l, moduleTitle: val } : l))
                              );
                            }}
                            placeholder="Module (tusaale: Module 1)"
                            className="px-3 py-1.5 text-xs bg-white border border-[#E2EAE4] rounded-lg"
                          />
                          <input
                            type="text"
                            required
                            value={lesson.title}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCourseLessons((prev) =>
                                prev.map((l, i) => (i === idx ? { ...l, title: val } : l))
                              );
                            }}
                            placeholder="Cinwaanka Casharka"
                            className="px-3 py-1.5 text-xs bg-white border border-[#E2EAE4] rounded-lg"
                          />
                          <input
                            type="text"
                            value={lesson.duration}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCourseLessons((prev) =>
                                prev.map((l, i) => (i === idx ? { ...l, duration: val } : l))
                              );
                            }}
                            placeholder="Muddada (18:30)"
                            className="px-3 py-1.5 text-xs bg-white border border-[#E2EAE4] rounded-lg font-mono"
                          />
                        </div>

                        <input
                          type="text"
                          value={lesson.summary}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCourseLessons((prev) =>
                              prev.map((l, i) => (i === idx ? { ...l, summary: val } : l))
                            );
                          }}
                          placeholder="Faahfaahin kooban oo casharka ah"
                          className="w-full px-3 py-1.5 text-xs bg-white border border-[#E2EAE4] rounded-lg"
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={lesson.videoUrl || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCourseLessons((prev) =>
                                  prev.map((l, i) => (i === idx ? { ...l, videoUrl: val } : l))
                                );
                              }}
                              placeholder="Video URL ama Upload Video →"
                              className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#E2EAE4] rounded-lg font-mono"
                            />
                            <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1B5E20] bg-white border border-[#C8DEC9] rounded-lg cursor-pointer shrink-0">
                              <Video className="w-3.5 h-3.5" />
                              <span>Upload Video</span>
                              <input
                                type="file"
                                accept="video/mp4,video/webm,video/quicktime"
                                className="hidden"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  const res = await uploadBinaryFile(f, `lesson-vid-${idx}`);
                                  if (res) {
                                    setCourseLessons((prev) =>
                                      prev.map((l, i) =>
                                        i === idx ? { ...l, videoUrl: res.url } : l
                                      )
                                    );
                                  }
                                }}
                              />
                            </label>
                          </div>

                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={lesson.pdfTitle || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCourseLessons((prev) =>
                                  prev.map((l, i) => (i === idx ? { ...l, pdfTitle: val } : l))
                                );
                              }}
                              placeholder="Magaca Khayraadka (PDF) →"
                              className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#E2EAE4] rounded-lg"
                            />
                            <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1B5E20] bg-white border border-[#C8DEC9] rounded-lg cursor-pointer shrink-0">
                              <FileText className="w-3.5 h-3.5" />
                              <span>{lesson.resourceUrl ? 'PDF ✓' : 'Upload PDF'}</span>
                              <input
                                type="file"
                                accept="application/pdf"
                                className="hidden"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  const res = await uploadBinaryFile(f, `lesson-pdf-${idx}`);
                                  if (res) {
                                    setCourseLessons((prev) =>
                                      prev.map((l, i) =>
                                        i === idx
                                          ? {
                                              ...l,
                                              resourceUrl: res.url,
                                              resourceName: res.fileName,
                                              pdfTitle: l.pdfTitle || res.fileName,
                                            }
                                          : l
                                      )
                                    );
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Course Quizzes Builder */}
                <div className="space-y-3 pt-4 border-t border-[#E2EAE4]">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-[#102016]">
                      Imtixaanaadka Koorsada (Quizzes)
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        setCourseQuizzes((prev) => [
                          ...prev,
                          {
                            id: `q-${Date.now()}-${prev.length + 1}`,
                            question: '',
                            options: ['Jawaab A', 'Jawaab B', 'Jawaab C', 'Jawaab D'],
                            correctIndex: 0,
                            explanation: '',
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Ku dar Su’aal Quiz</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {courseQuizzes.map((q, qIdx) => (
                      <div
                        key={q.id}
                        className="p-4 bg-[#F8FAF9] border border-[#E2EAE4] rounded-xl space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-semibold text-[#1B5E20]">
                            Su’aal #{qIdx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setCourseQuizzes((prev) => prev.filter((_, i) => i !== qIdx))
                            }
                            className="text-xs text-red-700 hover:underline cursor-pointer"
                          >
                            Ka saar
                          </button>
                        </div>
                        <input
                          type="text"
                          required
                          value={q.question}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCourseQuizzes((prev) =>
                              prev.map((item, i) => (i === qIdx ? { ...item, question: val } : item))
                            );
                          }}
                          placeholder="Qor su'aasha imtixaanka..."
                          className="w-full px-3 py-1.5 text-xs bg-white border border-[#E2EAE4] rounded-lg"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`correct-${q.id}`}
                                checked={q.correctIndex === oIdx}
                                onChange={() =>
                                  setCourseQuizzes((prev) =>
                                    prev.map((item, i) =>
                                      i === qIdx ? { ...item, correctIndex: oIdx } : item
                                    )
                                  )
                                }
                              />
                              <input
                                type="text"
                                required
                                value={opt}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setCourseQuizzes((prev) =>
                                    prev.map((item, i) =>
                                      i === qIdx
                                        ? {
                                            ...item,
                                            options: item.options.map((o, oi) =>
                                              oi === oIdx ? val : o
                                            ),
                                          }
                                        : item
                                    )
                                  );
                                }}
                                className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#E2EAE4] rounded-lg"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </form>

              {/* Courses Table */}
              <div className="bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2EAE4] flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-[#102016]">
                    Koorsooyinka Website-ka ({filteredCourses.length})
                  </h3>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#4A5D50] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={courseSearch}
                      onChange={(e) => setCourseSearch(e.target.value)}
                      placeholder="Raadi koorso..."
                      className="pl-9 pr-3 py-1.5 text-xs border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                </div>
                <div className="divide-y divide-[#E2EAE4]">
                  {filteredCourses.map((c) => (
                    <div
                      key={c.id}
                      className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-[#F8FAF9]"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-14 h-10 rounded-lg overflow-hidden border border-[#E2EAE4] shrink-0">
                          <ImageWithFallback
                            src={c.image}
                            alt={c.title}
                            className="w-full h-full object-cover"
                            aspectClass="aspect-[4/3]"
                          />
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-sm font-bold text-[#102016] truncate">{c.title}</p>
                          <p className="text-xs text-[#4A5D50] tabular-nums">
                            {c.category} · {c.instructor} · ${c.price} · {c.lessons.length} Cashar ·{' '}
                            {c.quizzes?.length || 0} Quiz
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => loadCourseForEdit(c)}
                          className="px-3 py-1.5 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer"
                        >
                          Wax ka beddel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(c.id)}
                          aria-label="Tirtir"
                          className="p-2 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PDF STORE & SALES */}
          {activeTab === 'pdfs' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSavePdf}
                className="bg-white border border-[#E2EAE4] rounded-2xl p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2EAE4]">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#102016]">
                      {editingPdfId
                        ? 'Wax ka Beddel Buugga PDF-ka'
                        : 'Soo Geli Buug PDF ah oo Cusub'}
                    </h2>
                    <p className="text-xs text-[#4A5D50]">
                      Upload faylka PDF-ka, ku dar ama ka saar cover-ka & video hordhaca, oo ku dar qiimaha
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingPdfId && (
                      <button
                        type="button"
                        onClick={resetPdfForm}
                        className="px-4 py-2 text-xs font-semibold text-[#4A5D50] border border-[#E2EAE4] rounded-lg cursor-pointer"
                      >
                        Jooji
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
                    >
                      {editingPdfId ? 'Cusboonaysii PDF-ka' : 'Daabac PDF-ka Website-ka'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Cinwaanka Buugga PDF
                    </label>
                    <input
                      type="text"
                      required
                      value={pdfTitle}
                      onChange={(e) => setPdfTitle(e.target.value)}
                      placeholder="Tusaale: Hagaha Beeraha Papaya & Drip Irrigation (PDF)"
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Qiimaha ($ USD)
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={pdfPrice}
                      onChange={(e) => setPdfPrice(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">Qaybta</label>
                    <input
                      type="text"
                      value={pdfCategory}
                      onChange={(e) => setPdfCategory(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Cinwaan-hoosaadka
                    </label>
                    <input
                      type="text"
                      value={pdfSubtitle}
                      onChange={(e) => setPdfSubtitle(e.target.value)}
                      placeholder="Buugga Farsamada..."
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Tirada Boggaga
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={pdfPages}
                      onChange={(e) => setPdfPages(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg font-mono tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-[#F8FAF9] border border-[#E2EAE4] rounded-xl">
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#102016]">
                      1. Upload Faylka PDF-ka
                    </label>
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#1B5E20] rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingField === 'pdf-file' ? 'Soo gelaya...' : 'Dooro Faylka PDF'}
                      </span>
                      <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const res = await uploadBinaryFile(f, 'pdf-file');
                          if (res) {
                            setPdfFileUrl(res.url);
                            setPdfFileName(res.fileName);
                          }
                        }}
                      />
                    </label>
                    <p className="text-xs text-[#4A5D50] truncate font-mono">
                      {pdfFileUrl ? pdfFileName || pdfFileUrl : 'Wali PDF lama soo gelin'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#102016]">
                      2. Cover Image (Ku dar ama Ka saar)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1B5E20] bg-white border border-[#C8DEC9] rounded-lg cursor-pointer">
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Upload Cover</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const res = await uploadBinaryFile(f, 'pdf-cover');
                            if (res) setPdfCoverImage(res.url);
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setPdfCoverImage('')}
                        className="px-3 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg cursor-pointer"
                      >
                        Ka Saar Cover-ka
                      </button>
                    </div>
                    <p className="text-xs text-[#4A5D50] truncate font-mono">
                      {pdfCoverImage ? pdfCoverImage : 'Cover la’aan (Clean PDF Card)'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#102016]">
                      3. Video Hordhac (Ku dar ama Ka saar)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1B5E20] bg-white border border-[#C8DEC9] rounded-lg cursor-pointer">
                        <Video className="w-3.5 h-3.5" />
                        <span>Upload Video</span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const res = await uploadBinaryFile(f, 'pdf-vid');
                            if (res) setPdfPreviewVideo(res.url);
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setPdfPreviewVideo('')}
                        className="px-3 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg cursor-pointer"
                      >
                        Ka Saar Video Hordhaca
                      </button>
                    </div>
                    <p className="text-xs text-[#4A5D50] truncate font-mono">
                      {pdfPreviewVideo ? pdfPreviewVideo : 'Video hordhac ma jiro'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Sharaxaadda Buugga
                    </label>
                    <textarea
                      rows={3}
                      value={pdfDescription}
                      onChange={(e) => setPdfDescription(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Qodobada Muhiimka ah (sadar kasta hal qodob)
                    </label>
                    <textarea
                      rows={3}
                      value={pdfHighlightsText}
                      onChange={(e) => setPdfHighlightsText(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                </div>
              </form>

              <div className="bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2EAE4]">
                  <h3 className="font-display text-base font-bold text-[#102016]">
                    Buugaagta PDF ee Website-ka ({adminData.pdfResources.length})
                  </h3>
                </div>
                <div className="divide-y divide-[#E2EAE4]">
                  {adminData.pdfResources.map((p) => (
                    <div
                      key={p.id}
                      className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-[#F8FAF9]"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-sm font-bold text-[#102016] truncate">{p.title}</p>
                        <p className="text-xs text-[#4A5D50] tabular-nums">
                          {p.category} · ${p.price} · {p.pages} Bog ·{' '}
                          {p.image ? 'Cover Leh' : 'Cover La’aan'} ·{' '}
                          {p.previewVideoUrl ? 'Video Hordhac Leh' : 'Video La’aan'} ·{' '}
                          {p.fileUrl ? 'PDF File ✓' : 'Template'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => loadPdfForEdit(p)}
                          className="px-3 py-1.5 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer"
                        >
                          Wax ka beddel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePdf(p.id)}
                          aria-label="Tirtir"
                          className="p-2 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* PDF Purchases Ledger */}
              <div className="bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2EAE4]">
                  <h3 className="font-display text-base font-bold text-[#102016]">
                    Taariikhda Iibka Buugaagta PDF ({adminData.pdfPurchases.length})
                  </h3>
                </div>
                {adminData.pdfPurchases.length === 0 ? (
                  <p className="p-8 text-center text-xs text-[#4A5D50]">
                    Wali buug PDF ah lagama iibsan.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#F8FAF9] border-b border-[#E2EAE4] text-[#4A5D50]">
                          <th className="py-3 px-4">Iibsade</th>
                          <th className="py-3 px-4">Buugga PDF</th>
                          <th className="py-3 px-4">Lacag-bixinta</th>
                          <th className="py-3 px-4">Taariikhda</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2EAE4]">
                        {adminData.pdfPurchases.map((ord) => (
                          <tr key={ord.id}>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-[#102016]">{ord.buyerName}</p>
                              <p className="text-[#4A5D50] font-mono">
                                {ord.buyerPhone} · {ord.buyerEmail}
                              </p>
                            </td>
                            <td className="py-3 px-4 font-medium">{ord.resourceTitle}</td>
                            <td className="py-3 px-4 font-mono tabular-nums">
                              ${ord.amountPaid} · {ord.paymentMethod}
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums text-[#4A5D50]">
                              {ord.purchasedAt.split('T')[0]}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: CONSULTANTS STUDIO */}
          {activeTab === 'consultants' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveConsultant}
                className="bg-white border border-[#E2EAE4] rounded-2xl p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2EAE4]">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#102016]">
                      {editingConsultantId
                        ? 'Wax ka Beddel La-taliyaha'
                        : 'Soo Geli La-taliye Cusub (Toos ugu Daabac Bogga Ballamaha)'}
                    </h2>
                    <p className="text-xs text-[#4A5D50]">
                      La-taliyaha aad halkaan ka geliso isla markiiba wuxuu ka soo muuqanayaa bogga Ballansashada
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingConsultantId && (
                      <button
                        type="button"
                        onClick={resetConsultantForm}
                        className="px-4 py-2 text-xs font-semibold text-[#4A5D50] border border-[#E2EAE4] rounded-lg cursor-pointer"
                      >
                        Jooji
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
                    >
                      {editingConsultantId ? 'Cusboonaysii La-taliyaha' : 'Daabac La-taliyaha'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Magaca La-taliyaha
                    </label>
                    <input
                      type="text"
                      required
                      value={consName}
                      onChange={(e) => setConsName(e.target.value)}
                      placeholder="Eng. Faarax Maxamed Nuur"
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Takhasuska (Specialty)
                    </label>
                    <input
                      type="text"
                      required
                      value={consSpecialty}
                      onChange={(e) => setConsSpecialty(e.target.value)}
                      placeholder="Waraabka Casriga ah & Papaya Orchards"
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                        Khibradda (Sano)
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={consExp}
                        onChange={(e) => setConsExp(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#E2EAE4] rounded-lg font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                        Khidmadda ($ USD)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={consFee}
                        onChange={(e) => setConsFee(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-[#E2EAE4] rounded-lg font-mono tabular-nums"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">Goobta</label>
                    <input
                      type="text"
                      value={consLocation}
                      onChange={(e) => setConsLocation(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Maalmaha Furan
                    </label>
                    <input
                      type="text"
                      value={consDays}
                      onChange={(e) => setConsDays(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Sawirka La-taliyaha
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Sawir</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const res = await uploadBinaryFile(f, 'cons-img');
                            if (res) setConsImage(res.url);
                          }}
                        />
                      </label>
                      <input
                        type="text"
                        value={consImage}
                        onChange={(e) => setConsImage(e.target.value)}
                        className="flex-1 px-2.5 py-2 text-xs border border-[#E2EAE4] rounded-lg font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                    Faahfaahinta & Khibradda La-taliyaha (Bio)
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={consBio}
                    onChange={(e) => setConsBio(e.target.value)}
                    placeholder="Sharaxaad kooban oo ku saabsan aqoonta iyo khibradda la-taliyaha..."
                    className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                  />
                </div>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {adminData.consultants.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white border border-[#E2EAE4] rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#E2EAE4] shrink-0">
                          <ImageWithFallback
                            src={c.image}
                            alt={c.name}
                            className="w-full h-full object-cover"
                            aspectClass="aspect-square"
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#102016] truncate">{c.name}</h3>
                          <p className="text-xs text-[#2E7D32] truncate">{c.specialty}</p>
                        </div>
                      </div>
                      <p className="text-xs text-[#4A5D50] line-clamp-2">{c.bio}</p>
                    </div>
                    <div className="pt-3 border-t border-[#E2EAE4] flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-[#1B5E20] tabular-nums">
                        ${c.fee} · {c.experienceYears} Sano
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => loadConsultantForEdit(c)}
                          className="px-2.5 py-1 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer"
                        >
                          Beddel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteConsultant(c.id)}
                          aria-label="Tirtir"
                          className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: BOOKINGS LEDGER */}
          {activeTab === 'bookings' && (
            <div className="bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-[#E2EAE4] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#102016]">
                    Ballamaha La-talinta ({filteredBookings.length})
                  </h2>
                  <p className="text-xs text-[#4A5D50]">
                    Arag cidda soo ballansatay, taleefanka, la-taliyaha, iyo waqtiga ballanta
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#4A5D50] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                      placeholder="Raadi magac, tel, ref..."
                      className="pl-9 pr-3 py-2 text-xs border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <select
                    value={bookingFilter}
                    onChange={(e) =>
                      setBookingFilter(e.target.value as 'ALL' | Booking['status'])
                    }
                    className="px-3 py-2 text-xs border border-[#E2EAE4] rounded-lg bg-white"
                  >
                    <option value="ALL">Xaaladaha Oo Dhan</option>
                    <option value="La Xaqiijiyay">La Xaqiijiyay</option>
                    <option value="La Dhammeeyay">La Dhammeeyay</option>
                    <option value="La Baajiyay">La Baajiyay</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      exportCsv(
                        'khayre-bookings.csv',
                        ['Ref', 'Client', 'Phone', 'Email', 'Consultant', 'Date', 'Time', 'Format', 'Amount', 'Status'],
                        filteredBookings.map((b) => [
                          b.referenceCode,
                          b.clientName,
                          b.clientPhone,
                          b.clientEmail,
                          b.consultantName,
                          b.date,
                          b.timeSlot,
                          b.format,
                          b.amount,
                          b.status,
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              {filteredBookings.length === 0 ? (
                <div className="p-12 text-center text-sm text-[#4A5D50]">
                  Wali ballan lama diiwaangelin ama lama helin wax u dhigma raadintaada.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F8FAF9] border-b border-[#E2EAE4] text-xs font-semibold text-[#4A5D50]">
                        <th className="py-3 px-4">Ref</th>
                        <th className="py-3 px-4">Cidda Ballansatay</th>
                        <th className="py-3 px-4">La-taliyaha & Qaabka</th>
                        <th className="py-3 px-4">Waqtiga Ballanta</th>
                        <th className="py-3 px-4">Lacagta</th>
                        <th className="py-3 px-4">Xaaladda & Maamulka</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2EAE4] text-xs">
                      {filteredBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-[#F8FAF9]">
                          <td className="py-3.5 px-4 font-mono font-semibold text-[#1B5E20] whitespace-nowrap">
                            {b.referenceCode}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-[#102016]">{b.clientName}</p>
                            <p className="text-[#4A5D50] font-mono tabular-nums">
                              {b.clientPhone} · {b.clientEmail}
                            </p>
                            {b.notes && (
                              <p className="text-[#4A5D50] mt-1 max-w-xs line-clamp-2">{b.notes}</p>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#102016]">{b.consultantName}</p>
                            <p className="text-[#4A5D50]">{b.format}</p>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-semibold text-[#102016] tabular-nums whitespace-nowrap">
                            {b.date} · {b.timeSlot}
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                            <span className="font-bold text-[#1B5E20]">${b.amount}</span>
                            <span className="block text-[11px] text-[#4A5D50]">
                              {b.paymentMethod}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <select
                                value={b.status}
                                onChange={(e) =>
                                  handleBookingStatus(b.id, e.target.value as Booking['status'])
                                }
                                className="px-2.5 py-1.5 text-xs font-semibold border border-[#E2EAE4] rounded-lg bg-white"
                              >
                                <option value="La Xaqiijiyay">La Xaqiijiyay</option>
                                <option value="La Dhammeeyay">La Dhammeeyay</option>
                                <option value="La Baajiyay">La Baajiyay</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleDeleteBooking(b.id)}
                                aria-label="Tirtir"
                                className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 7: CERTIFICATES & STUDENT PROGRESS */}
          {activeTab === 'certificates' && (
            <div className="bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-[#E2EAE4] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#102016]">
                    Shahaadooyinka & Horumarka Ardayda ({filteredEnrollments.length})
                  </h2>
                  <p className="text-xs text-[#4A5D50]">
                    Kormeero horumarka casharrada, natiijooyinka imtixaanka, iyo ardayda qaadatay Shahaadada
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#4A5D50] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={certSearch}
                      onChange={(e) => setCertSearch(e.target.value)}
                      placeholder="Raadi arday, koorso, CERT..."
                      className="pl-9 pr-3 py-2 text-xs border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <select
                    value={certFilter}
                    onChange={(e) =>
                      setCertFilter(e.target.value as 'ALL' | 'CERTIFIED' | 'IN_PROGRESS')
                    }
                    className="px-3 py-2 text-xs border border-[#E2EAE4] rounded-lg bg-white"
                  >
                    <option value="ALL">Dhammaan Ardayda</option>
                    <option value="CERTIFIED">Shahaado Qaatay</option>
                    <option value="IN_PROGRESS">Casharro Socda</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      exportCsv(
                        'khayre-certificates-progress.csv',
                        ['Student', 'Phone', 'Email', 'Course', 'LessonsDone', 'CertificateID', 'IssuedAt'],
                        filteredEnrollments.map((enr) => [
                          enr.studentName,
                          enr.studentPhone,
                          enr.studentEmail,
                          enr.courseTitle,
                          enr.completedLessonIds.length,
                          enr.certificateId || 'Pending',
                          enr.certificateIssuedAt || '',
                        ])
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              {filteredEnrollments.length === 0 ? (
                <div className="p-12 text-center text-sm text-[#4A5D50]">
                  <Users className="w-8 h-8 mx-auto mb-2 text-[#4A5D50]" />
                  <p>Wali arday kuma jirto qaybtan.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F8FAF9] border-b border-[#E2EAE4] text-xs font-semibold text-[#4A5D50]">
                        <th className="py-3 px-4">Ardayga (Cidda Qaadatay)</th>
                        <th className="py-3 px-4">Koorsada</th>
                        <th className="py-3 px-4">Horumarka (Progress)</th>
                        <th className="py-3 px-4">Imtixaanka (Quiz)</th>
                        <th className="py-3 px-4">Shahaadada</th>
                        <th className="py-3 px-4">Tallaabo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2EAE4] text-xs">
                      {filteredEnrollments.map((enr) => {
                        const course = adminData.courses.find((c) => c.id === enr.courseId);
                        const total = course?.lessons.length || 1;
                        const done = enr.completedLessonIds.length;
                        const pct = Math.min(100, Math.round((done / total) * 100));
                        return (
                          <tr key={enr.id} className="hover:bg-[#F8FAF9]">
                            <td className="py-3.5 px-4">
                              <p className="font-bold text-[#102016]">{enr.studentName}</p>
                              <p className="text-[#4A5D50] font-mono">
                                {enr.studentPhone} · {enr.studentEmail}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 font-medium text-[#102016] max-w-xs">
                              {enr.courseTitle}
                            </td>
                            <td className="py-3.5 px-4 min-w-[140px]">
                              <div className="flex items-center justify-between font-mono tabular-nums mb-1">
                                <span>
                                  {done}/{total} Cashar
                                </span>
                                <span className="font-bold text-[#1B5E20]">{pct}%</span>
                              </div>
                              <div className="h-1.5 bg-[#E2EAE4] rounded-full overflow-hidden">
                                <div className="h-full bg-[#1B5E20]" style={{ width: `${pct}%` }} />
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono tabular-nums">
                              {typeof enr.quizScore === 'number'
                                ? `${enr.quizScore}/${enr.quizTotal} (${
                                    enr.quizPassed ? 'Gudbay' : 'Dhacay'
                                  })`
                                : '—'}
                            </td>
                            <td className="py-3.5 px-4">
                              {enr.certificateId ? (
                                <div>
                                  <p className="font-mono font-bold text-[#1B5E20]">
                                    {enr.certificateId}
                                  </p>
                                  {enr.certificateIssuedAt && (
                                    <p className="text-[11px] text-[#4A5D50] font-mono tabular-nums">
                                      {enr.certificateIssuedAt.split('T')[0]}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <span className="text-[#4A5D50]">Wali ma qaadan</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {enr.certificateId ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => setPreviewCertificate(enr)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>Eeg</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleEnrollmentAction(enr.id, 'revoke_certificate')
                                      }
                                      className="px-2.5 py-1.5 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg cursor-pointer"
                                    >
                                      Ka Noqo
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleEnrollmentAction(enr.id, 'complete_all')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
                                  >
                                    <Award className="w-3.5 h-3.5" />
                                    <span>Dhammee & Bixi Shahaado</span>
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 8: PROJECTS PORTFOLIO MANAGER (Create / Edit / Delete) */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveProject}
                className="bg-white border border-[#E2EAE4] rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2EAE4]">
                  <h2 className="font-display text-lg font-bold text-[#102016]">
                    {editingProjectId ? 'Wax ka Beddel Mashruuca' : 'Ku Dar Mashruuc Cusub'}
                  </h2>
                  <div className="flex items-center gap-2">
                    {editingProjectId && (
                      <button
                        type="button"
                        onClick={resetProjectForm}
                        className="px-4 py-2 text-xs font-semibold text-[#4A5D50] border border-[#E2EAE4] rounded-lg cursor-pointer"
                      >
                        Jooji
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
                    >
                      {editingProjectId ? 'Cusboonaysii Mashruuca' : 'Daabac Mashruuca'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    placeholder="Cinwaanka Mashruuca"
                    className="md:col-span-2 px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    value={projYear}
                    onChange={(e) => setProjYear(e.target.value)}
                    placeholder="Sanadka (2026)"
                    className="px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg font-mono"
                  />
                  <input
                    type="text"
                    required
                    value={projCategory}
                    onChange={(e) => setProjCategory(e.target.value)}
                    placeholder="Qaybta Mashruuca"
                    className="px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                  />
                  <input
                    type="text"
                    required
                    value={projLocation}
                    onChange={(e) => setProjLocation(e.target.value)}
                    placeholder="Goobta (Garowe, Puntland)"
                    className="px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                  />
                  <input
                    type="text"
                    value={projMetric}
                    onChange={(e) => setProjMetric(e.target.value)}
                    placeholder="Natiijada (+85% Wax-soo-saar)"
                    className="px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Sawirka Mashruuca</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const res = await uploadBinaryFile(f, 'proj-img');
                        if (res) setProjImage(res.url);
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={projImage}
                    onChange={(e) => setProjImage(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs border border-[#E2EAE4] rounded-lg font-mono"
                  />
                </div>

                <textarea
                  rows={2}
                  value={projSummary}
                  onChange={(e) => setProjSummary(e.target.value)}
                  placeholder="Soo koobidda mashruuca..."
                  className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <textarea
                    rows={2}
                    value={projChallenges}
                    onChange={(e) => setProjChallenges(e.target.value)}
                    placeholder="Caqabadihii jiray..."
                    className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                  />
                  <textarea
                    rows={2}
                    value={projSolution}
                    onChange={(e) => setProjSolution(e.target.value)}
                    placeholder="Xalka injineernimo ee la keenay..."
                    className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                  />
                </div>

                <textarea
                  rows={2}
                  value={projResultsText}
                  onChange={(e) => setProjResultsText(e.target.value)}
                  placeholder="Natiijooyinkii ka soo baxay (sadar kasta hal qodob)"
                  className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                />
              </form>

              <div className="bg-white border border-[#E2EAE4] rounded-2xl divide-y divide-[#E2EAE4]">
                {adminData.projects.map((p) => (
                  <div key={p.id} className="px-6 py-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#102016] truncate">{p.title}</p>
                      <p className="text-xs text-[#4A5D50] tabular-nums">
                        {p.location} · {p.year} · {p.impactMetric}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => loadProjectForEdit(p)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg cursor-pointer"
                      >
                        Wax ka beddel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(p.id)}
                        aria-label="Tirtir"
                        className="p-2 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 9: ACCOUNT CREDENTIALS & MESSAGES */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <form
                onSubmit={handleUpdateCredentials}
                className="bg-white border border-[#E2EAE4] rounded-2xl p-6 space-y-4"
              >
                <div className="pb-3 border-b border-[#E2EAE4]">
                  <h2 className="font-display text-lg font-bold text-[#102016]">
                    Beddel Username-ka & Password-ka Maamulka
                  </h2>
                  <p className="text-xs text-[#4A5D50]">
                    Geli password-kaaga hadda jira si aad u beddesho username ama password cusub
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Password-ka Hadda Jira
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPwd}
                      onChange={(e) => setCurrentPwd(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Username Cusub
                    </label>
                    <input
                      type="text"
                      required
                      value={nextUsername}
                      onChange={(e) => setNextUsername(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      Password Cusub (Optional)
                    </label>
                    <input
                      type="password"
                      value={nextPwd}
                      onChange={(e) => setNextPwd(e.target.value)}
                      placeholder="Ugu yaraan 6 xaraf"
                      className="w-full px-3.5 py-2 text-sm border border-[#E2EAE4] rounded-lg"
                    />
                  </div>
                </div>

                {credStatus && (
                  <p className="text-xs font-medium text-[#1B5E20] bg-[#EBF5EC] px-3.5 py-2 rounded-lg">
                    {credStatus}
                  </p>
                )}

                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
                >
                  Cusboonaysii Aqoonsiga
                </button>
              </form>

              <div className="bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2EAE4]">
                  <h3 className="font-display text-base font-bold text-[#102016]">
                    Fariimaha Soo Gaaray ({adminData.contactMessages.length})
                  </h3>
                </div>
                {adminData.contactMessages.length === 0 ? (
                  <p className="p-8 text-center text-xs text-[#4A5D50]">Wali fariin ma jirto.</p>
                ) : (
                  <div className="divide-y divide-[#E2EAE4]">
                    {adminData.contactMessages.map((m) => (
                      <div key={m.id} className="px-6 py-4 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-[#102016]">
                            {m.name} · <span className="font-mono text-xs text-[#4A5D50]">{m.email}</span>
                          </p>
                          <p className="text-xs text-[#4A5D50]">{m.message}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteMessage(m.id)}
                          aria-label="Tirtir"
                          className="p-2 text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Printable Certificate Preview Modal */}
      {previewCertificate && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border-4 border-[#1B5E20] rounded-2xl max-w-2xl w-full p-8 space-y-6 text-center">
            <div className="flex justify-between items-center no-print">
              <span className="font-mono text-xs text-[#4A5D50]">
                {previewCertificate.certificateId}
              </span>
              <button
                type="button"
                onClick={() => setPreviewCertificate(null)}
                className="p-2 border border-[#E2EAE4] rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 py-4 border-y border-[#E2EAE4]">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#2E7D32]">
                Khayre Institute of Agri-Technology · Garowe, Puntland
              </p>
              <h2 className="font-display text-3xl font-bold text-[#102016]">
                Shahaadada Qalin-jabinta
              </h2>
              <p className="text-sm text-[#4A5D50]">Waxaa la guddoonsiiyay ardayga:</p>
              <p className="font-display text-2xl font-bold text-[#1B5E20]">
                {previewCertificate.studentName}
              </p>
              <p className="text-sm text-[#4A5D50]">
                Kadib markii uu si guul leh u dhammaystiray koorsada:
              </p>
              <p className="font-semibold text-base text-[#102016]">
                {previewCertificate.courseTitle}
              </p>
              <div className="pt-4 flex items-center justify-center gap-8 text-xs text-[#4A5D50] font-mono tabular-nums">
                <span>ID: {previewCertificate.certificateId}</span>
                <span>
                  Taariikh:{' '}
                  {(previewCertificate.certificateIssuedAt || previewCertificate.enrolledAt).split(
                    'T'
                  )[0]}
                </span>
              </div>
            </div>

            <div className="flex justify-center gap-3 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Daabac Shahaadada</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPortal;
