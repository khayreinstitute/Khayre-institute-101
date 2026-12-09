import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  HelpCircle,
  Pause,
  Play,
  Printer,
  Search,
  ShoppingCart,
  Smartphone,
  Star,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import type {
  CertificateVerifyResult,
  Course,
  Enrollment,
  Language,
  PaymentMethod,
  PdfPurchase,
  PdfResource,
  SiteSettings,
} from '../types';
import { ImageWithFallback } from './ImageWithFallback';
import { PageBanner } from './PageBanner';
import { PdfStorePage } from './PdfStorePage';

interface CoursesPageProps {
  courses: Course[];
  pdfResources: PdfResource[];
  siteSettings?: SiteSettings;
  lang: Language;
  initialSection?: 'courses' | 'pdf';
  initialSelectedCourse?: Course | null;
  onClearInitialCourse?: () => void;
  onEnrolled: (enrollments: Enrollment[], studentEmail: string) => void;
  onPdfPurchased: (purchase: PdfPurchase) => void;
}

const DEFAULT_PAYMENT_METHODS: PaymentMethod[] = [
  'EVC Plus',
  'Zaad',
  'Sahal',
  'E-Dahab',
  'Mastercard / Visa',
];

function getEffectivePrice(course: Course): number {
  if (course.discountPercent && course.discountPercent > 0) {
    return Math.round(course.price * (1 - course.discountPercent / 100));
  }
  return course.price;
}

export function CoursesPage({
  courses,
  pdfResources,
  siteSettings,
  lang,
  initialSection = 'courses',
  initialSelectedCourse,
  onClearInitialCourse,
  onEnrolled,
  onPdfPurchased,
}: CoursesPageProps) {
  const paymentMethods =
    siteSettings?.enabledPaymentMethods && siteSettings.enabledPaymentMethods.length > 0
      ? siteSettings.enabledPaymentMethods
      : DEFAULT_PAYMENT_METHODS;
  const [sectionTab, setSectionTab] = useState<'courses' | 'pdf'>(initialSection);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | 'Beginner' | 'Advanced'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailCourse, setDetailCourse] = useState<Course | null>(initialSelectedCourse ?? null);
  const [detailTab, setDetailTab] = useState<'overview' | 'lessons' | 'quiz' | 'reviews'>('overview');
  const [cart, setCart] = useState<Course[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Preview video player state
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewProgress, setPreviewProgress] = useState(18);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{ score: number; total: number; passed: boolean } | null>(null);

  // Student Progress & Certificate session lookup
  const [learnerLookupInput, setLearnerLookupInput] = useState('');
  const [myEnrollments, setMyEnrollments] = useState<Enrollment[]>([]);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupBusy, setLookupBusy] = useState(false);

  // Public Certificate Verification
  const [certVerifyCode, setCertVerifyCode] = useState('');
  const [certVerifyResult, setCertVerifyResult] = useState<CertificateVerifyResult | null>(null);
  const [certVerifyBusy, setCertVerifyBusy] = useState(false);

  // Checkout form state
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(paymentMethods[0]);
  const [paymentAccount, setPaymentAccount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<Enrollment[] | null>(null);

  useEffect(() => {
    setSectionTab(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (initialSelectedCourse) {
      setSectionTab('courses');
      setDetailCourse(initialSelectedCourse);
      setDetailTab('overview');
      setQuizAnswers({});
      setQuizResult(null);
      onClearInitialCourse?.();
    }
  }, [initialSelectedCourse, onClearInitialCourse]);

  useEffect(() => {
    if (!previewPlaying) return;
    const timer = window.setInterval(() => {
      setPreviewProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 300);
    return () => window.clearInterval(timer);
  }, [previewPlaying]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(courses.map((c) => c.category)));
    return ['ALL', ...cats];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchCat = selectedCategory === 'ALL' || c.category === selectedCategory;
      const matchLevel =
        selectedLevel === 'ALL' || (c.level || 'Beginner') === selectedLevel;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      return matchCat && matchLevel && matchSearch;
    });
  }, [courses, selectedCategory, selectedLevel, searchQuery]);

  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + getEffectivePrice(item), 0), [cart]);

  const activeEnrollment = useMemo(() => {
    if (!detailCourse) return null;
    return myEnrollments.find((e) => e.courseId === detailCourse.id) || null;
  }, [detailCourse, myEnrollments]);

  const activeEnrollmentPaid = activeEnrollment
    ? (activeEnrollment.paymentStatus || 'Paid') === 'Paid'
    : true;

  const addToCart = (course: Course) => {
    setCart((prev) => (prev.some((c) => c.id === course.id) ? prev : [...prev, course]));
  };

  const buyNow = (course: Course) => {
    addToCart(course);
    setDetailCourse(null);
    setSuccessOrder(null);
    setCheckoutOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const downloadSyllabus = (course: Course) => {
    const content = [
      'KHAYRE INSTITUTE OF AGRI-TECHNOLOGY — COURSE SYLLABUS',
      '=============================================================',
      `Course: ${course.title}`,
      `Instructor: ${course.instructor}`,
      `Duration: ${course.duration} | Price: $${course.price}`,
      '',
      'WHAT YOU WILL LEARN:',
      ...course.outcomes.map((o, i) => `${i + 1}. ${o}`),
      '',
      'CURRICULUM MODULES:',
      ...course.lessons.map(
        (l, i) =>
          `${i + 1}. ${l.moduleTitle ? `[${l.moduleTitle}] ` : ''}${l.title} (${l.duration})\n   ${l.summary}`
      ),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${course.id}-syllabus.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleLearnerLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    if (learnerLookupInput.trim().length < 4) {
      setLookupError(
        lang === 'so'
          ? 'Geli email-kaaga ama taleefankaaga si aad u aragto horumarkaaga.'
          : 'Enter your email or phone number.'
      );
      return;
    }
    setLookupBusy(true);
    try {
      const res = await fetch('/api/student/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: learnerLookupInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Diiwaan lama helin.');
      } else {
        setMyEnrollments(data as Enrollment[]);
        if ((data as Enrollment[]).length === 0) {
          setLookupError(
            lang === 'so'
              ? 'Email-kan ama lambarkan wali koorso kuma diiwaangashana.'
              : 'No course enrollments matched that email or phone.'
          );
        }
      }
    } catch {
      setLookupError('Xiriirka server-ka ayaa go’ay.');
    } finally {
      setLookupBusy(false);
    }
  };

  const toggleLessonComplete = async (enrollment: Enrollment, lessonId: string) => {
    const currentlyDone = enrollment.completedLessonIds.includes(lessonId);
    try {
      const res = await fetch(`/api/enrollments/${enrollment.id}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, completed: !currentlyDone }),
      });
      if (res.ok) {
        const updated = (await res.json()) as Enrollment;
        setMyEnrollments((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      }
    } catch {
      // Ignore transient network failure
    }
  };

  const handleGradeQuiz = async (course: Course) => {
    const questions = course.quizzes || [];
    if (questions.length === 0) return;
    let score = 0;
    questions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) score += 1;
    });
    const total = questions.length;
    const passed = score / total >= 0.6;
    setQuizResult({ score, total, passed });

    if (activeEnrollment) {
      try {
        const res = await fetch(`/api/enrollments/${activeEnrollment.id}/progress`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quizScore: score, quizTotal: total, quizPassed: passed }),
        });
        if (res.ok) {
          const updated = (await res.json()) as Enrollment;
          setMyEnrollments((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
        }
      } catch {
        // Ignore transient network failure
      }
    }
  };

  const handleCertVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = certVerifyCode.trim();
    if (!q) return;
    setCertVerifyBusy(true);
    try {
      const res = await fetch(`/api/certificates/verify/${encodeURIComponent(q)}`);
      const data = (await res.json()) as CertificateVerifyResult;
      setCertVerifyResult(data);
    } catch {
      setCertVerifyResult({ valid: false, certificateId: q });
    } finally {
      setCertVerifyBusy(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!studentName.trim() || !studentEmail.includes('@') || studentPhone.trim().length < 7) {
      setErrorMsg(
        lang === 'so'
          ? 'Fadlan geli magacaaga oo buuxa, email sax ah, iyo lambarka taleefanka.'
          : 'Please enter a valid full name, email address, and phone number.'
      );
      return;
    }
    if (cart.length === 0) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName,
          studentEmail,
          studentPhone,
          courseIds: cart.map((c) => c.id),
          paymentMethod,
          paymentAccount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Cilad ayaa ka dhacday diiwaangelinta.');
      } else {
        const created = data as Enrollment[];
        setSuccessOrder(created);
        setMyEnrollments((prev) => [
          ...created.filter((c) => !prev.some((p) => p.id === c.id)),
          ...prev,
        ]);
        setCart([]);
        onEnrolled(created, studentEmail.trim());
      }
    } catch {
      setErrorMsg('Xiriirka server-ka ayaa go’ay. Fadlan isku day mar kale.');
    } finally {
      setSubmitting(false);
    }
  };

  const previewLesson = detailCourse?.lessons.find((l) => l.isPreview) || detailCourse?.lessons[0];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <PageBanner
        title={
          sectionTab === 'courses'
            ? lang === 'so'
              ? 'Koorsooyinka & Buugaagta PDF'
              : 'Courses & PDF Library'
            : lang === 'so'
            ? 'Buugaagta PDF (PDF Store)'
            : 'PDF Manuals & Guides'
        }
        subtitle={
          sectionTab === 'courses'
            ? lang === 'so'
              ? 'Ku baro xawaarahaaga casharro muuqaal ah, imtixaanno, buugaag PDF ah, iyo shahaadooyin'
              : 'Learn at your own pace with video modules, quizzes, PDF manuals, and certificates'
            : lang === 'so'
            ? 'Soo deji tilmaamaha beeraha, buugaagta Greenhouses, iyo qorshayaasha ganacsiga'
            : 'Download practical agricultural manuals, templates, and seasonal calendars'
        }
        rightSlot={
          sectionTab === 'courses' ? (
            <button
              type="button"
              onClick={() => {
                setSuccessOrder(null);
                setCheckoutOpen(true);
              }}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 bg-white text-[#102016] hover:bg-[#F8FAF9] rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-[#1B5E20]" aria-hidden="true" />
              <span>{lang === 'so' ? 'Gaariga' : 'Cart'}</span>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#EBF5EC] text-[#1B5E20] tabular-nums">
                {cart.length}
              </span>
            </button>
          ) : undefined
        }
      />

      {/* Two-part Courses & PDF Switcher + Quick Learner Progress Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 p-1.5 bg-white border border-[#E2EAE4] rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setSectionTab('courses')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sectionTab === 'courses'
                ? 'bg-[#1B5E20] text-white'
                : 'text-[#4A5D50] hover:text-[#102016]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>{lang === 'so' ? 'Koorsooyinka (Courses)' : 'Courses'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('pdf')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              sectionTab === 'pdf'
                ? 'bg-[#1B5E20] text-white'
                : 'text-[#4A5D50] hover:text-[#102016]'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{lang === 'so' ? 'Buugaagta PDF (PDF)' : 'PDF Guides'}</span>
          </button>
        </div>

        {sectionTab === 'courses' && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            <form onSubmit={handleLearnerLookup} className="flex items-center gap-2">
              <input
                type="text"
                value={learnerLookupInput}
                onChange={(e) => setLearnerLookupInput(e.target.value)}
                placeholder={
                  lang === 'so'
                    ? 'Email / Tel si aad u aragto Progress-ka...'
                    : 'Email / Phone for progress...'
                }
                className="flex-1 sm:w-64 px-3.5 py-2 text-xs sm:text-sm bg-white border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
              <button
                type="submit"
                disabled={lookupBusy}
                className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#1B5E20] bg-[#EBF5EC] hover:bg-[#DCEEE0] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                {lookupBusy ? '...' : lang === 'so' ? 'Eeg Horumarka' : 'My Progress'}
              </button>
            </form>

            <form onSubmit={handleCertVerify} className="flex items-center gap-2">
              <input
                type="text"
                value={certVerifyCode}
                onChange={(e) => setCertVerifyCode(e.target.value)}
                placeholder={lang === 'so' ? 'Hubi Shahaado (CERT-...)' : 'Verify Cert ID...'}
                className="flex-1 sm:w-44 px-3 py-2 text-xs font-mono bg-white border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
              <button
                type="submit"
                disabled={certVerifyBusy}
                className="px-3 py-2 text-xs font-semibold text-[#10264A] bg-white border border-[#E2EAE4] hover:border-[#10264A] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                {certVerifyBusy ? '...' : lang === 'so' ? 'Hubi' : 'Verify'}
              </button>
            </form>
          </div>
        )}
      </div>

      {certVerifyResult && sectionTab === 'courses' && (
        <div
          className={`rounded-xl px-4 py-3 text-xs border flex flex-wrap items-center justify-between gap-2 ${
            certVerifyResult.valid
              ? 'bg-[#EBF5EC] border-[#81C784] text-[#1B5E20]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {certVerifyResult.valid ? (
            <span>
              <strong>{certVerifyResult.certificateId}</strong> ·{' '}
              {certVerifyResult.studentName} — {certVerifyResult.courseTitle} ({lang === 'so' ? 'Shahaado Sax ah' : 'Verified Valid'})
            </span>
          ) : (
            <span>
              {lang === 'so'
                ? `Shahaadada ${certVerifyResult.certificateId} lama helin ama lama xaqiijin.`
                : `Certificate ${certVerifyResult.certificateId} could not be verified.`}
            </span>
          )}
          <button
            type="button"
            onClick={() => setCertVerifyResult(null)}
            className="text-xs underline cursor-pointer"
          >
            {lang === 'so' ? 'Xir' : 'Dismiss'}
          </button>
        </div>
      )}

      {lookupError && sectionTab === 'courses' && (
        <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">
          {lookupError}
        </p>
      )}

      {myEnrollments.length > 0 && sectionTab === 'courses' && (
        <div className="bg-white border border-[#C8DEC9] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#102016]">
              {lang === 'so' ? 'Koorsooyinkaaga & Shahaadooyinkaaga' : 'Your Active Courses & Certificates'}
            </h2>
            <span className="text-xs text-[#4A5D50]">{myEnrollments[0].studentName}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myEnrollments.map((enr) => {
              const c = courses.find((item) => item.id === enr.courseId);
              const totalLessons = c?.lessons.length || 1;
              const pct = Math.min(
                100,
                Math.round((enr.completedLessonIds.length / totalLessons) * 100)
              );
              const isPaid = (enr.paymentStatus || 'Paid') === 'Paid';
              return (
                <div
                  key={enr.id}
                  className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E2EAE4] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#102016]">{enr.courseTitle}</h3>
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums ${
                          isPaid ? 'text-[#1B5E20]' : 'text-amber-700'
                        }`}
                      >
                        {isPaid ? `${pct}%` : enr.paymentStatus || 'Pending'}
                      </span>
                    </div>
                    <div className="h-2 bg-[#E2EAE4] rounded-full overflow-hidden">
                      <div className="h-full bg-[#1B5E20]" style={{ width: `${pct}%` }} />
                    </div>
                    {!isPaid ? (
                      <p className="text-xs text-amber-800">
                        {lang === 'so'
                          ? 'Casharrada iyo shahaadadu waxay furmayaan marka lacag-bixinta la xaqiijiyo.'
                          : 'Lessons and certificate unlock once payment is verified.'}
                      </p>
                    ) : (
                      enr.certificateId && (
                        <div className="flex items-center justify-between pt-1 text-xs text-[#1B5E20] font-semibold">
                          <span className="inline-flex items-center gap-1">
                            <Award className="w-4 h-4" />
                            {lang === 'so' ? 'Shahaado:' : 'Certificate:'} {enr.certificateId}
                          </span>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1 underline cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>{lang === 'so' ? 'Daabac' : 'Print'}</span>
                          </button>
                        </div>
                      )
                    )}
                  </div>
                  {c && isPaid && (
                    <button
                      type="button"
                      onClick={() => {
                        setDetailCourse(c);
                        setDetailTab('lessons');
                      }}
                      className="text-xs font-semibold text-[#1B5E20] hover:underline text-left cursor-pointer"
                    >
                      {lang === 'so' ? 'Sii wad Casharrada & Imtixaanka →' : 'Continue Lessons & Quiz →'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {sectionTab === 'pdf' ? (
        <PdfStorePage
          resources={pdfResources}
          lang={lang}
          enabledPaymentMethods={paymentMethods}
          onPurchased={onPdfPurchased}
          embedded
        />
      ) : (
        <>
          {/* Filter Tabs (Level & Category) + Search */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 p-1 bg-[#F1F5F2] rounded-lg">
                  {(['ALL', 'Beginner', 'Advanced'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSelectedLevel(lvl)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        selectedLevel === lvl
                          ? 'bg-[#1B5E20] text-white'
                          : 'text-[#4A5D50] hover:text-[#102016]'
                      }`}
                    >
                      {lvl === 'ALL'
                        ? lang === 'so'
                          ? 'Dhammaan'
                          : 'All'
                        : lvl === 'Beginner'
                        ? lang === 'so'
                          ? 'Bilow'
                          : 'Beginner'
                        : lang === 'so'
                        ? 'Sare'
                        : 'Advanced'}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E2EAE4] rounded-lg">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#EBF5EC] text-[#1B5E20]'
                          : 'text-[#4A5D50] hover:text-[#102016]'
                      }`}
                    >
                      {cat === 'ALL' ? (lang === 'so' ? 'Qaybaha Oo Dhan' : 'All Categories') : cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative w-full lg:w-72">
                <Search
                  className="w-4 h-4 text-[#4A5D50] absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={lang === 'so' ? 'Raadi koorso ama macallin...' : 'Search courses...'}
                  aria-label={lang === 'so' ? 'Raadi koorso' : 'Search courses'}
                  className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                />
              </div>
            </div>
          </div>

          {/* Course Catalog Cards */}
          {filteredCourses.length === 0 ? (
            <div className="bg-white border border-[#E2EAE4] rounded-2xl p-12 text-center space-y-3">
              <p className="font-display text-lg font-semibold text-[#102016]">
                {lang === 'so' ? 'Koorso lama helin' : 'No matching courses found'}
              </p>
              <p className="text-sm text-[#4A5D50]">
                {lang === 'so'
                  ? 'Beddel ereyga raadinta ama dooro "Dhammaan".'
                  : 'Try adjusting your search query or filter category.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCourses.map((course) => {
                const inCart = cart.some((c) => c.id === course.id);
                return (
                  <article
                    key={course.id}
                    className="bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden flex flex-col sm:flex-row hover:border-[#81C784] transition-colors"
                  >
                    <div
                      onClick={() => {
                        setDetailCourse(course);
                        setDetailTab('overview');
                        setQuizAnswers({});
                        setQuizResult(null);
                      }}
                      className="sm:w-48 md:w-52 shrink-0 aspect-[4/3] sm:aspect-auto overflow-hidden border-b sm:border-b-0 sm:border-r border-[#E2EAE4] cursor-pointer"
                    >
                      <ImageWithFallback
                        src={course.image}
                        alt={course.title}
                        className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-200"
                      />
                    </div>

                    <div className="flex-1 p-5 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-[#4A5D50] tabular-nums">
                          <span>{course.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{course.duration}</span>
                        </div>
                        <h2
                          onClick={() => {
                            setDetailCourse(course);
                            setDetailTab('overview');
                          }}
                          className="font-display text-lg font-bold text-[#102016] leading-snug hover:text-[#1B5E20] cursor-pointer"
                        >
                          {course.title}
                        </h2>
                        <p className="text-xs text-[#4A5D50]">{course.instructor}</p>
                        <p className="text-xs text-[#4A5D50] line-clamp-2">{course.description}</p>
                      </div>

                      <div className="pt-3 border-t border-[#E2EAE4] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="font-display text-xl font-bold text-[#1B5E20] tabular-nums">
                            ${getEffectivePrice(course)}
                          </span>
                          {course.discountPercent && course.discountPercent > 0 ? (
                            <span className="text-xs line-through text-[#4A5D50] tabular-nums">
                              ${course.price}
                            </span>
                          ) : null}
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#102016] tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-[#F4C430] text-[#F4C430]" />
                            {course.rating.toFixed(1)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setDetailCourse(course);
                              setDetailTab('overview');
                              setQuizAnswers({});
                              setQuizResult(null);
                            }}
                            className="px-3 py-1.5 text-xs font-semibold text-[#1B5E20] bg-[#F1F5F2] hover:bg-[#E3EFE5] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {lang === 'so' ? 'Eeg Koorsada →' : 'View Course →'}
                          </button>
                          <button
                            type="button"
                            onClick={() => (inCart ? setCheckoutOpen(true) : buyNow(course))}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {inCart
                              ? lang === 'so'
                                ? 'Bixi'
                                : 'Checkout'
                              : lang === 'so'
                              ? 'Iibso'
                              : 'Enroll'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Course Detail Modal (Overview / Lessons+Videos+Resources / Quizzes / Reviews) */}
          {detailCourse && (
            <div
              className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
              role="dialog"
              aria-modal="true"
              aria-label={detailCourse.title}
            >
              <div className="bg-white border border-[#E2EAE4] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="relative h-48 sm:h-56 overflow-hidden border-b border-[#E2EAE4]">
                  <ImageWithFallback
                    src={detailCourse.image}
                    alt={detailCourse.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
                  <button
                    type="button"
                    onClick={() => {
                      setDetailCourse(null);
                      setPreviewPlaying(false);
                      setActiveLessonId(null);
                    }}
                    aria-label="Xir"
                    className="absolute top-4 right-4 p-2 rounded-lg bg-white/95 text-[#102016] hover:bg-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-4 left-6 right-6 text-white space-y-1">
                    <p className="text-xs font-medium text-[#81C784]">
                      {detailCourse.category} · {detailCourse.duration}
                    </p>
                    <h2 className="font-display text-xl sm:text-2xl font-bold">
                      {detailCourse.title}
                    </h2>
                    <div className="flex items-center gap-3 text-xs text-white/90 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-[#F4C430] text-[#F4C430]" />
                        {detailCourse.rating.toFixed(1)}
                      </span>
                      <span>·</span>
                      <span>
                        {detailCourse.studentsCount} {lang === 'so' ? 'Arday' : 'learners'}
                      </span>
                      <span>·</span>
                      <span>{detailCourse.instructor}</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  <div className="flex items-center gap-6 border-b border-[#E2EAE4] overflow-x-auto">
                    {(
                      [
                        { id: 'overview', labelSo: 'Guudmar', labelEn: 'Overview' },
                        {
                          id: 'lessons',
                          labelSo: `Casharrada & Videos (${detailCourse.lessons.length})`,
                          labelEn: `Modules (${detailCourse.lessons.length})`,
                        },
                        {
                          id: 'quiz',
                          labelSo: `Imtixaan (${detailCourse.quizzes?.length || 0})`,
                          labelEn: `Quizzes (${detailCourse.quizzes?.length || 0})`,
                        },
                        { id: 'reviews', labelSo: 'Qiimeynta', labelEn: 'Reviews' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDetailTab(t.id)}
                        className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          detailTab === t.id
                            ? 'text-[#1B5E20] border-[#1B5E20]'
                            : 'text-[#4A5D50] border-transparent hover:text-[#102016]'
                        }`}
                      >
                        {lang === 'so' ? t.labelSo : t.labelEn}
                      </button>
                    ))}
                  </div>

                  {detailTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                      <div className="md:col-span-7 space-y-6">
                        <p className="text-sm text-[#4A5D50] leading-relaxed">
                          {detailCourse.description}
                        </p>
                        <div className="space-y-2">
                          <h3 className="font-display text-lg font-bold text-[#102016]">
                            {lang === 'so' ? 'Waxa aad Baran Doonto?' : "What You'll Learn?"}
                          </h3>
                          <ul className="space-y-2.5">
                            {detailCourse.outcomes.map((item) => (
                              <li key={item} className="flex items-start gap-2.5 text-sm text-[#4A5D50]">
                                <CheckCircle2 className="w-4 h-4 text-[#1B5E20] mt-0.5 shrink-0" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {!detailCourse.previewRemoved && (detailCourse.previewVideoUrl || previewLesson) && (
                          <div className="rounded-xl overflow-hidden border border-[#E2EAE4] bg-[#102016] text-white">
                            {detailCourse.previewVideoUrl ? (
                              <video
                                src={detailCourse.previewVideoUrl}
                                controls
                                className="w-full aspect-video bg-black"
                              />
                            ) : (
                              previewLesson && (
                                <div className="p-5 space-y-4 bg-gradient-to-br from-[#102016] via-[#173621] to-[#1B5E20]">
                                  <div className="flex items-center justify-between text-xs text-white/80">
                                    <span>
                                      {lang === 'so' ? 'Muuqaal Hordhac ah' : 'Watch Preview'} ·{' '}
                                      {previewLesson.duration}
                                    </span>
                                    <span>{detailCourse.instructor}</span>
                                  </div>
                                  <div>
                                    <h4 className="font-display text-base font-bold">
                                      {previewLesson.title}
                                    </h4>
                                    <p className="text-xs text-white/80 mt-1">{previewLesson.summary}</p>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <button
                                      type="button"
                                      onClick={() => setPreviewPlaying((p) => !p)}
                                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white text-[#102016] rounded-lg text-xs font-semibold cursor-pointer"
                                    >
                                      {previewPlaying ? (
                                        <>
                                          <Pause className="w-3.5 h-3.5" />
                                          <span>{lang === 'so' ? 'Jooji' : 'Pause'}</span>
                                        </>
                                      ) : (
                                        <>
                                          <Play className="w-3.5 h-3.5" />
                                          <span>{lang === 'so' ? 'Daawo Hordhaca' : 'Watch Preview'}</span>
                                        </>
                                      )}
                                    </button>
                                    <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-[#81C784] transition-all duration-300"
                                        style={{ width: `${previewProgress}%` }}
                                      />
                                    </div>
                                    <span className="font-mono text-xs tabular-nums">
                                      {previewProgress}%
                                    </span>
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-5 space-y-4">
                        <div className="bg-[#F8FAF9] border border-[#E2EAE4] rounded-xl p-6 space-y-4">
                          <div className="flex items-baseline justify-between">
                            <span className="text-sm text-[#4A5D50]">
                              {lang === 'so' ? 'Qiimaha Koorsada' : 'Course Price'}
                            </span>
                            <div className="flex items-baseline gap-2">
                              {detailCourse.discountPercent && detailCourse.discountPercent > 0 ? (
                                <span className="text-sm line-through text-[#4A5D50] tabular-nums">
                                  ${detailCourse.price}
                                </span>
                              ) : null}
                              <span className="font-display text-3xl font-bold text-[#1B5E20] tabular-nums">
                                ${getEffectivePrice(detailCourse)}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => buyNow(detailCourse)}
                            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
                          >
                            <span>
                              {lang === 'so'
                                ? `Isku Qor Hadda — $${getEffectivePrice(detailCourse)}`
                                : `Enroll Now — $${getEffectivePrice(detailCourse)}`}
                            </span>
                            <ArrowRight className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => downloadSyllabus(detailCourse)}
                            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-[#1B5E20] bg-white border border-[#1B5E20]/30 hover:border-[#1B5E20] rounded-lg cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>
                              {lang === 'so' ? 'Soo Deji Manhajka (PDF)' : 'Download Syllabus (PDF)'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              addToCart(detailCourse);
                              setDetailCourse(null);
                            }}
                            className="w-full py-2 px-4 text-xs font-medium text-[#4A5D50] hover:text-[#102016] cursor-pointer"
                          >
                            {lang === 'so' ? '+ Ku dar Gaariga Iibsiga' : '+ Add to Cart'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {detailTab === 'lessons' && (
                    <div className="space-y-4">
                      {activeEnrollment && !activeEnrollmentPaid && (
                        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-3 text-xs font-medium">
                          {lang === 'so'
                            ? 'Lacag-bixinta koorsadan wali lama xaqiijin. Calaamadaynta casharradu way xiran tahay ilaa la xaqiijiyo.'
                            : 'Payment verification is pending for this enrollment. Progress tracking is locked until verified.'}
                        </div>
                      )}
                      {detailCourse.lessons.map((lesson, idx) => {
                        const isDone = activeEnrollment?.completedLessonIds.includes(lesson.id);
                        const isOpen = activeLessonId === lesson.id;
                        return (
                          <div
                            key={lesson.id}
                            className="border border-[#E2EAE4] rounded-xl overflow-hidden bg-white"
                          >
                            <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="space-y-1">
                                {lesson.moduleTitle && (
                                  <p className="text-xs font-semibold text-[#2E7D32]">
                                    {lesson.moduleTitle}
                                  </p>
                                )}
                                <div className="text-sm font-semibold text-[#102016]">
                                  <span className="font-mono text-xs text-[#2E7D32] mr-2">
                                    {String(idx + 1).padStart(2, '0')}.
                                  </span>
                                  {lesson.title}
                                </div>
                                <p className="text-xs text-[#4A5D50]">{lesson.summary}</p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <span className="font-mono text-xs text-[#4A5D50] tabular-nums">
                                  {lesson.duration}
                                </span>
                                {lesson.videoUrl && activeEnrollmentPaid && (
                                  <button
                                    type="button"
                                    onClick={() => setActiveLessonId(isOpen ? null : lesson.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#1B5E20] rounded-lg cursor-pointer"
                                  >
                                    <Video className="w-3.5 h-3.5" />
                                    <span>{isOpen ? 'Qari' : 'Daawo Video'}</span>
                                  </button>
                                )}
                                {lesson.resourceUrl && activeEnrollmentPaid && (
                                  <a
                                    href={lesson.resourceUrl}
                                    download={lesson.resourceName || `${lesson.id}.pdf`}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1B5E20] bg-[#EBF5EC] rounded-lg"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>{lesson.pdfTitle || 'PDF'}</span>
                                  </a>
                                )}
                                {activeEnrollment && activeEnrollmentPaid && (
                                  <button
                                    type="button"
                                    onClick={() => toggleLessonComplete(activeEnrollment, lesson.id)}
                                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                                      isDone
                                        ? 'bg-[#EBF5EC] border-[#1B5E20] text-[#1B5E20]'
                                        : 'bg-white border-[#E2EAE4] text-[#4A5D50]'
                                    }`}
                                  >
                                    {isDone ? 'La Dhammeeyay ✓' : 'Calaamadee'}
                                  </button>
                                )}
                              </div>
                            </div>
                            {isOpen && lesson.videoUrl && (
                              <div className="border-t border-[#E2EAE4] bg-black p-2">
                                <video src={lesson.videoUrl} controls className="w-full aspect-video rounded-lg" />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {detailTab === 'quiz' && (
                    <div className="space-y-5">
                      {!detailCourse.quizzes || detailCourse.quizzes.length === 0 ? (
                        <p className="text-sm text-[#4A5D50]">
                          {lang === 'so'
                            ? 'Wali su’aalo imtixaan ah laguma darin koorsadan.'
                            : 'No quizzes published for this course yet.'}
                        </p>
                      ) : (
                        <>
                          {detailCourse.quizzes.map((q, qIdx) => (
                            <div
                              key={q.id}
                              className="p-5 border border-[#E2EAE4] rounded-xl bg-[#F8FAF9] space-y-3"
                            >
                              <p className="text-sm font-semibold text-[#102016]">
                                <span className="font-mono text-[#1B5E20] mr-2">
                                  Q{qIdx + 1}.
                                </span>
                                {q.question}
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {q.options.map((opt, oIdx) => {
                                  const selected = quizAnswers[q.id] === oIdx;
                                  const showCorrect = quizResult !== null && oIdx === q.correctIndex;
                                  const showWrong =
                                    quizResult !== null && selected && oIdx !== q.correctIndex;
                                  return (
                                    <button
                                      key={oIdx}
                                      type="button"
                                      onClick={() =>
                                        setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                      }
                                      className={`px-3.5 py-2.5 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                                        showCorrect
                                          ? 'bg-[#EBF5EC] border-[#1B5E20] text-[#1B5E20]'
                                          : showWrong
                                          ? 'bg-red-50 border-red-400 text-red-700'
                                          : selected
                                          ? 'bg-white border-[#1B5E20] text-[#1B5E20]'
                                          : 'bg-white border-[#E2EAE4] text-[#102016]'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                              {quizResult !== null && q.explanation && (
                                <p className="text-xs text-[#4A5D50] pt-1">{q.explanation}</p>
                              )}
                            </div>
                          ))}

                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <button
                              type="button"
                              onClick={() => handleGradeQuiz(detailCourse)}
                              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
                            >
                              <HelpCircle className="w-4 h-4" />
                              <span>{lang === 'so' ? 'Gudbi Imtixaanka' : 'Submit Quiz'}</span>
                            </button>

                            {quizResult && (
                              <div className="text-sm font-semibold text-[#1B5E20] tabular-nums">
                                {lang === 'so' ? 'Natiijada:' : 'Score:'} {quizResult.score} /{' '}
                                {quizResult.total} —{' '}
                                {quizResult.passed
                                  ? lang === 'so'
                                    ? 'Waad Gudubtay!'
                                    : 'Passed!'
                                  : lang === 'so'
                                  ? 'Dib u isku day'
                                  : 'Try again'}
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {detailTab === 'reviews' && (
                    <div className="space-y-4">
                      {detailCourse.reviews.length === 0 ? (
                        <p className="text-sm text-[#4A5D50]">
                          {lang === 'so'
                            ? 'Wali qiimeyn laguma qorin koorsadan.'
                            : 'No student reviews yet.'}
                        </p>
                      ) : (
                        detailCourse.reviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="border border-[#E2EAE4] rounded-xl p-4 space-y-1.5 bg-[#F8FAF9]"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-[#102016]">
                                {rev.author} · {rev.role}
                              </span>
                              <span className="font-mono text-[#1B5E20]">{rev.rating}.0 / 5</span>
                            </div>
                            <p className="text-sm text-[#102016]">“{rev.comment}”</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Slide-Over Cart & Checkout */}
          {checkoutOpen && (
            <div
              className="fixed inset-0 z-50 bg-black/50 flex justify-end"
              role="dialog"
              aria-modal="true"
              aria-label="Checkout"
            >
              <div className="bg-white w-full max-w-lg h-full overflow-y-auto border-l border-[#E2EAE4] flex flex-col justify-between">
                <div className="p-6 space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-[#E2EAE4]">
                    <h2 className="font-display text-xl font-bold text-[#102016]">
                      {successOrder
                        ? lang === 'so'
                          ? 'Iibsashadu Way Guulaysatay'
                          : 'Enrollment Confirmed'
                        : lang === 'so'
                        ? 'Gaariga Iibsiga & Lacag-bixinta'
                        : 'Cart & Checkout'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setCheckoutOpen(false)}
                      aria-label="Xir"
                      className="p-2 rounded-lg border border-[#E2EAE4] hover:bg-[#F8FAF9] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {successOrder ? (
                    <div className="space-y-6">
                      <div className="bg-[#F8FAF9] border border-[#81C784] rounded-xl p-6 space-y-3">
                        <div className="flex items-center gap-2 text-[#1B5E20] font-semibold">
                          <CheckCircle2 className="w-5 h-5" />
                          <span>
                            {lang === 'so'
                              ? 'Waad ku mahadsan tahay! Koorsooyinkaaga waa la furay.'
                              : 'Thank you! Your courses are now unlocked.'}
                          </span>
                        </div>
                        <p className="text-sm text-[#4A5D50]">
                          {lang === 'so'
                            ? 'Diiwaangelintaada waa la xaqiijiyay. Casharrada iyo shahaadada waxaad kala socon kartaa boggan adigoo gelinaya email-kaaga.'
                            : 'Your enrollment is confirmed. Track lessons and certificates on this page using your email.'}
                        </p>
                        <ul className="space-y-1 text-sm font-medium text-[#102016] pt-2">
                          {successOrder.map((enr) => (
                            <li key={enr.id}>· {enr.courseTitle}</li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => setCheckoutOpen(false)}
                        className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
                      >
                        {lang === 'so' ? 'Ku laabo Koorsooyinka' : 'Back to Courses'}
                      </button>
                    </div>
                  ) : cart.length === 0 ? (
                    <div className="py-12 text-center space-y-3">
                      <ShoppingCart className="w-8 h-8 text-[#4A5D50] mx-auto" />
                      <p className="text-sm text-[#4A5D50]">
                        {lang === 'so'
                          ? 'Gaariga iibsiga hadda waa maran yahay.'
                          : 'Your shopping cart is currently empty.'}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-3">
                        {cart.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-4 p-3 border border-[#E2EAE4] rounded-xl"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#102016] truncate">
                                {item.title}
                              </p>
                              <p className="text-xs text-[#4A5D50]">{item.instructor}</p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-mono text-sm font-semibold text-[#1B5E20] tabular-nums">
                                ${getEffectivePrice(item)}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                aria-label="Ka saar"
                                className="p-1.5 text-[#4A5D50] hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                        <div className="flex items-center justify-between pt-3 border-t border-[#E2EAE4]">
                          <span className="text-sm font-medium text-[#4A5D50]">
                            {lang === 'so' ? 'Wadarta Guud' : 'Total Due'}
                          </span>
                          <span className="font-display text-2xl font-bold text-[#1B5E20] tabular-nums">
                            ${cartTotal}
                          </span>
                        </div>
                      </div>

                      <form onSubmit={handleCheckout} className="space-y-4 pt-2 border-t border-[#E2EAE4]">
                        <h3 className="font-display text-base font-semibold text-[#102016]">
                          {lang === 'so' ? 'Xogta Ardayga & Habka Lacag-bixinta' : 'Student & Payment Info'}
                        </h3>

                        <div>
                          <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                            {lang === 'so' ? 'Magaca Oo Buuxa' : 'Full Name'}
                          </label>
                          <input
                            type="text"
                            required
                            value={studentName}
                            onChange={(e) => setStudentName(e.target.value)}
                            placeholder="Cabdiqaadir Xasan Cali"
                            className="w-full px-3 py-2 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                              Email
                            </label>
                            <input
                              type="email"
                              required
                              value={studentEmail}
                              onChange={(e) => setStudentEmail(e.target.value)}
                              placeholder="arday@example.com"
                              className="w-full px-3 py-2 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                              {lang === 'so' ? 'Telefoonka' : 'Phone Number'}
                            </label>
                            <input
                              type="tel"
                              required
                              value={studentPhone}
                              onChange={(e) => setStudentPhone(e.target.value)}
                              placeholder="906775440"
                              className="w-full px-3 py-2 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#4A5D50] mb-2">
                            {lang === 'so' ? 'Dooro Habka Lacag-bixinta' : 'Payment Method'}
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {paymentMethods.map((pm) => (
                              <button
                                key={pm}
                                type="button"
                                onClick={() => setPaymentMethod(pm)}
                                className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors text-left cursor-pointer ${
                                  paymentMethod === pm
                                    ? 'border-[#1B5E20] bg-[#F1F5F2] text-[#1B5E20]'
                                    : 'border-[#E2EAE4] text-[#4A5D50] hover:border-[#81C784]'
                                }`}
                              >
                                {pm}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                            {paymentMethod === 'Mastercard / Visa'
                              ? lang === 'so'
                                ? 'Lambarka Kaarka'
                                : 'Card Number'
                              : `${paymentMethod} ${lang === 'so' ? 'Lambarka Lacag-bixinta' : 'Number'}`}
                          </label>
                          <div className="relative">
                            {paymentMethod === 'Mastercard / Visa' ? (
                              <CreditCard className="w-4 h-4 text-[#4A5D50] absolute left-3 top-1/2 -translate-y-1/2" />
                            ) : (
                              <Smartphone className="w-4 h-4 text-[#4A5D50] absolute left-3 top-1/2 -translate-y-1/2" />
                            )}
                            <input
                              type="text"
                              required
                              value={paymentAccount}
                              onChange={(e) => setPaymentAccount(e.target.value)}
                              placeholder={
                                paymentMethod === 'Mastercard / Visa'
                                  ? '4532 8910 2231 1902'
                                  : '906775440'
                              }
                              className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20] font-mono"
                            />
                          </div>
                        </div>

                        {errorMsg && (
                          <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                            {errorMsg}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                        >
                          {submitting
                            ? lang === 'so'
                              ? 'Waa la xaqiijinayaa...'
                              : 'Processing...'
                            : `${lang === 'so' ? 'Xaqiiji Lacag-bixinta' : 'Confirm Payment'} · $${cartTotal}`}
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
