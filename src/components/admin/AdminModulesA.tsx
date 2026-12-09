import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  CreditCard,
  Download,
  Edit3,
  Eye,
  FileText,
  Plus,
  Printer,
  Search,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import type {
  Booking,
  Consultant,
  Course,
  Enrollment,
  Lesson,
  PaymentMethod,
  PaymentStatus,
  PaymentTransaction,
  PdfResource,
  QuizQuestion,
} from '../../types';
import { AdminCharts } from './AdminCharts';
import {
  type AdminModuleProps,
  PaginationBar,
  StatusBadge,
  VALID_PAYMENT_METHODS,
  exportToCsv,
  formatShortDate,
  uploadAdminAsset,
} from './adminConfig';

/* ------------------------------------------------------------------ */
/* 1. DASHBOARD MODULE                                                */
/* ------------------------------------------------------------------ */
export function DashboardModule({
  store,
  lang,
  currentUser,
  onNavigateTab,
}: AdminModuleProps) {
  const transactions = store.transactions || [];
  const paidRevenue = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + t.amount, 0);
  const pendingPayments = transactions.filter((t) => t.status === 'Pending');
  const pendingAmount = pendingPayments.reduce((s, t) => s + t.amount, 0);
  const uniqueStudents = new Set(store.enrollments.map((e) => e.studentEmail.toLowerCase())).size;
  const activeCourses = store.courses.filter((c) => c.published !== false).length;
  const upcomingConsultations = store.bookings.filter((b) => b.status === 'La Xaqiijiyay');
  const issuedCertificates = store.enrollments.filter((e) => Boolean(e.certificateId)).length;

  const can = (perm: typeof currentUser.permissions[number]) =>
    currentUser.permissions.includes(perm);

  const kpis = [
    {
      label: lang === 'so' ? 'Wadarta Dakhliga (Paid)' : 'Total Revenue',
      value: `$${paidRevenue.toLocaleString()}`,
      sub: `${transactions.filter((t) => t.status === 'Paid').length} ${
        lang === 'so' ? 'lacag-bixin' : 'verified tx'
      }`,
      icon: CreditCard,
      accent: 'bg-[#E9F7F0] text-[#20A66B]',
    },
    {
      label: lang === 'so' ? 'Ardayda Diiwaangashan' : 'Enrolled Students',
      value: String(uniqueStudents),
      sub: `${store.enrollments.length} ${lang === 'so' ? 'koorso iibsi' : 'enrollments'}`,
      icon: Users,
      accent: 'bg-[#EEF2F7] text-[#10264A]',
    },
    {
      label: lang === 'so' ? 'Koorsooyinka Firfircoon' : 'Active Courses',
      value: String(activeCourses),
      sub: `${store.pdfResources.length} ${lang === 'so' ? 'buugaag PDF' : 'PDF guides'}`,
      icon: BookOpen,
      accent: 'bg-[#E9F7F0] text-[#20A66B]',
    },
    {
      label: lang === 'so' ? 'Lacagaha Sugaya' : 'Pending Payments',
      value: String(pendingPayments.length),
      sub: `$${pendingAmount} ${lang === 'so' ? 'xaqiijin sugaya' : 'awaiting check'}`,
      icon: CalendarClock,
      accent: 'bg-[#FFF8DF] text-[#9A7000]',
    },
  ];

  const recentTransactions = transactions.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#10264A]">
            {lang === 'so' ? 'Xarunta Maamulka Khayre Institute' : 'Executive Overview'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'so'
              ? `Ku soo dhawoow, ${currentUser.name} (${currentUser.role}) — Xogta tooska ah ee xarunta`
              : `Welcome back, ${currentUser.name} (${currentUser.role}) — Live institutional metrics`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {can('courses') && (
            <button
              type="button"
              onClick={() => onNavigateTab('courses')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#20A66B] hover:bg-[#198C59] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{lang === 'so' ? 'Koorso Cusub' : 'New Course'}</span>
            </button>
          )}
          {can('students') && (
            <button
              type="button"
              onClick={() => onNavigateTab('students')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#10264A] bg-white border border-[#E5E9F0] hover:border-[#10264A] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{lang === 'so' ? 'Diiwaangeli Arday' : 'Register Student'}</span>
            </button>
          )}
          {can('finance') && (
            <button
              type="button"
              onClick={() => onNavigateTab('finance')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#10264A] bg-[#FFC928] hover:bg-[#F2BA16] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>
                {lang === 'so' ? 'Hubi Lacagaha' : 'Verify Payments'} ({pendingPayments.length})
              </span>
            </button>
          )}
          {can('cms') && (
            <button
              type="button"
              onClick={() => onNavigateTab('cms')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#10264A] hover:bg-[#19396F] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{lang === 'so' ? 'CMS Websaydhka' : 'Edit Website CMS'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="bg-white border border-[#E5E9F0] rounded-2xl p-5 flex items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#64748B]">{k.label}</p>
                <p className="font-display text-2xl font-bold text-[#10264A] tabular-nums">
                  {k.value}
                </p>
                <p className="text-[11px] text-[#64748B] tabular-nums">{k.sub}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${k.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive SVG Revenue & Payment Charts */}
      <AdminCharts store={store} lang={lang} />

      {/* Bottom Row: Recent Transactions & Upcoming Consultations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-[#10264A]">
                {lang === 'so' ? 'Dhaqdhaqaaqyada Ugu Dambeeyay' : 'Recent Transactions'}
              </h2>
              <p className="text-xs text-[#64748B]">
                {lang === 'so'
                  ? 'Iibsashada koorsooyinka, PDF-yada, iyo la-talinta'
                  : 'Latest course, e-book, and consultation orders'}
              </p>
            </div>
            {can('finance') && (
              <button
                type="button"
                onClick={() => onNavigateTab('finance')}
                className="text-xs font-semibold text-[#20A66B] hover:underline cursor-pointer"
              >
                {lang === 'so' ? 'Dhammaan →' : 'View all →'}
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E9F0] text-[#64748B]">
                  <th className="py-2 pr-3 font-medium">Ref</th>
                  <th className="py-2 pr-3 font-medium">{lang === 'so' ? 'Macmiil' : 'Customer'}</th>
                  <th className="py-2 pr-3 font-medium">{lang === 'so' ? 'Nooca' : 'Type'}</th>
                  <th className="py-2 pr-3 font-medium">{lang === 'so' ? 'Qiime' : 'Amount'}</th>
                  <th className="py-2 font-medium">{lang === 'so' ? 'Xaalad' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9F0]">
                {recentTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[#64748B]">
                      {lang === 'so' ? 'Wali wax lacag-bixin ah ma jiraan.' : 'No transactions recorded yet.'}
                    </td>
                  </tr>
                ) : (
                  recentTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-[#10264A] whitespace-nowrap">
                        {tx.referenceCode}
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-[#1E293B] truncate max-w-[140px]">
                        {tx.customerName}
                      </td>
                      <td className="py-2.5 pr-3 text-[#64748B]">{tx.type}</td>
                      <td className="py-2.5 pr-3 font-mono font-semibold text-[#10264A] tabular-nums">
                        ${tx.amount}
                      </td>
                      <td className="py-2.5">
                        <StatusBadge status={tx.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E9F0] rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-sm font-bold text-[#10264A]">
                  {lang === 'so' ? 'Ballamaha La-talinta Soo Socda' : 'Upcoming Consultations'}
                </h2>
                <p className="text-xs text-[#64748B]">
                  {upcomingConsultations.length} {lang === 'so' ? 'ballan oo firfircoon' : 'confirmed sessions'} ·{' '}
                  {issuedCertificates} {lang === 'so' ? 'shahaado' : 'certificates issued'}
                </p>
              </div>
              {can('consultations') && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('consultations')}
                  className="text-xs font-semibold text-[#20A66B] hover:underline cursor-pointer"
                >
                  {lang === 'so' ? 'Maaree →' : 'Manage →'}
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {upcomingConsultations.length === 0 ? (
                <p className="text-xs text-[#64748B] py-4 text-center">
                  {lang === 'so' ? 'Ma jiraan ballamo soo socda.' : 'No upcoming consultations.'}
                </p>
              ) : (
                upcomingConsultations.slice(0, 4).map((b) => (
                  <div
                    key={b.id}
                    className="p-3 rounded-xl bg-[#F4F6F9] border border-[#E5E9F0] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#10264A] truncate">{b.clientName}</p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {b.consultantName} · {b.format}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-[11px] font-semibold text-[#20A66B] tabular-nums">
                        {b.date}
                      </p>
                      <p className="font-mono text-[11px] text-[#64748B] tabular-nums">
                        {b.timeSlot}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. STUDENT MANAGEMENT MODULE                                       */
/* ------------------------------------------------------------------ */
export function StudentsModule({
  store,
  token,
  lang,
  onRefresh,
  onConfirm,
  onNotify,
}: AdminModuleProps) {
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [payFilter, setPayFilter] = useState<'ALL' | PaymentStatus>('ALL');
  const [page, setPage] = useState(1);
  const [selectedProfileEmail, setSelectedProfileEmail] = useState<string | null>(null);
  const [regOpen, setRegOpen] = useState(false);

  // Registration form
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [courseId, setCourseId] = useState(store.courses[0]?.id || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('EVC Plus');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Paid');
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.enrollments.filter((e) => {
      const mCourse = courseFilter === 'ALL' || e.courseId === courseFilter;
      const mPay = payFilter === 'ALL' || (e.paymentStatus || 'Paid') === payFilter;
      const mSearch =
        !q ||
        e.studentName.toLowerCase().includes(q) ||
        e.studentEmail.toLowerCase().includes(q) ||
        e.studentPhone.toLowerCase().includes(q) ||
        e.courseTitle.toLowerCase().includes(q);
      return mCourse && mPay && mSearch;
    });
  }, [store.enrollments, courseFilter, payFilter, search]);

  const pageSize = 8;
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const profileEnrollments = useMemo(() => {
    if (!selectedProfileEmail) return [];
    return store.enrollments.filter(
      (e) => e.studentEmail.toLowerCase() === selectedProfileEmail.toLowerCase()
    );
  }, [selectedProfileEmail, store.enrollments]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          studentName,
          studentEmail,
          studentPhone,
          courseId,
          paymentMethod,
          paymentStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || 'Diiwaangelintu wey fashilantay.', 'err');
      } else {
        onNotify(lang === 'so' ? 'Arday cusub waa la diiwaangeliyay.' : 'Student registered successfully.');
        setRegOpen(false);
        setStudentName('');
        setStudentEmail('');
        setStudentPhone('');
        await onRefresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteEnrollment = (enr: Enrollment) => {
    onConfirm({
      title: lang === 'so' ? 'Tirtir Diiwaanka Ardayga?' : 'Remove Student Enrollment?',
      message:
        lang === 'so'
          ? `Ma hubtaa inaad tirtirto diiwaangelinta ${enr.studentName} ee koorsada "${enr.courseTitle}"?`
          : `Remove ${enr.studentName}'s enrollment in "${enr.courseTitle}"?`,
      danger: true,
      confirmLabel: lang === 'so' ? 'Haa, Tirtir' : 'Delete',
      onConfirm: async () => {
        const res = await fetch(`/api/admin/enrollments/${enr.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          onNotify(lang === 'so' ? 'Diiwaanka waa la tirtiray.' : 'Enrollment deleted.');
          await onRefresh();
        } else {
          onNotify('Failed to delete enrollment', 'err');
        }
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#10264A]">
            {lang === 'so' ? 'Maamulka Ardayda & Horumarka' : 'Student Management'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'so'
              ? 'Diiwaanka ardayda, koorsooyinka ay gateen, natiijooyinka imtixaanka, iyo shahaadooyinka'
              : 'Student directory, course progress, quiz scores, and issued certificates'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'khayre-students.csv',
                ['Name', 'Email', 'Phone', 'Course', 'Paid ($)', 'Payment Status', 'Progress %', 'Certificate ID'],
                filtered.map((e) => {
                  const total = store.courses.find((c) => c.id === e.courseId)?.lessons.length || 1;
                  const pct = Math.min(100, Math.round((e.completedLessonIds.length / total) * 100));
                  return [
                    e.studentName,
                    e.studentEmail,
                    e.studentPhone,
                    e.courseTitle,
                    e.amountPaid,
                    e.paymentStatus || 'Paid',
                    `${pct}%`,
                    e.certificateId || '',
                  ];
                })
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#10264A] bg-white border border-[#E5E9F0] hover:border-[#10264A] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setRegOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#20A66B] hover:bg-[#198C59] rounded-lg cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{lang === 'so' ? 'Diiwaangeli Arday' : 'Register Student'}</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5E9F0] rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={lang === 'so' ? 'Raadi magac, email, ama taleefan...' : 'Search student name, email, or phone...'}
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E5E9F0] rounded-lg focus:outline-none focus:border-[#10264A]"
          />
        </div>
        <select
          value={courseFilter}
          onChange={(e) => {
            setCourseFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs border border-[#E5E9F0] rounded-lg bg-white text-[#10264A]"
        >
          <option value="ALL">{lang === 'so' ? 'Dhammaan Koorsooyinka' : 'All Courses'}</option>
          {store.courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <select
          value={payFilter}
          onChange={(e) => {
            setPayFilter(e.target.value as 'ALL' | PaymentStatus);
            setPage(1);
          }}
          className="px-3 py-2 text-xs border border-[#E5E9F0] rounded-lg bg-white text-[#10264A]"
        >
          <option value="ALL">{lang === 'so' ? 'Xaaladda Lacagta' : 'All Payment Status'}</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E9F0] text-[#64748B]">
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Ardayga' : 'Student'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Koorsada' : 'Course'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Horumarka' : 'Progress'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Imtixaan' : 'Quiz'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Lacagta' : 'Payment'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Shahaado' : 'Certificate'}</th>
                <th className="py-2.5 text-right font-semibold">{lang === 'so' ? 'Ficil' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9F0]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#64748B]">
                    {lang === 'so' ? 'Wax arday ah lama helin.' : 'No student enrollments found.'}
                  </td>
                </tr>
              ) : (
                paged.map((enr) => {
                  const totalLessons = store.courses.find((c) => c.id === enr.courseId)?.lessons.length || 1;
                  const pct = Math.min(100, Math.round((enr.completedLessonIds.length / totalLessons) * 100));
                  return (
                    <tr key={enr.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-[#10264A]">{enr.studentName}</p>
                        <p className="text-[11px] text-[#64748B] font-mono">
                          {enr.studentEmail} · {enr.studentPhone}
                        </p>
                      </td>
                      <td className="py-3 pr-3 font-medium text-[#1E293B] max-w-[180px] truncate">
                        {enr.courseTitle}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="w-24 space-y-1">
                          <span className="font-mono text-[11px] text-[#10264A] tabular-nums">
                            {pct}% ({enr.completedLessonIds.length}/{totalLessons})
                          </span>
                          <div className="h-1.5 bg-[#E5E9F0] rounded-full overflow-hidden">
                            <div className="h-full bg-[#20A66B]" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-3 font-mono tabular-nums text-[#334155]">
                        {enr.quizTotal ? `${enr.quizScore ?? 0}/${enr.quizTotal}` : '—'}
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge status={enr.paymentStatus || 'Paid'} />
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px] text-[#10264A]">
                        {enr.certificateId ? enr.certificateId : '—'}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedProfileEmail(enr.studentEmail)}
                            title={lang === 'so' ? 'Eeg Xogta' : 'View Profile'}
                            className="p-1.5 rounded-lg border border-[#E5E9F0] text-[#10264A] hover:bg-[#F4F6F9] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteEnrollment(enr)}
                            title={lang === 'so' ? 'Tirtir' : 'Delete'}
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={page}
          totalItems={filtered.length}
          pageSize={pageSize}
          lang={lang}
          onPageChange={setPage}
        />
      </div>

      {/* Register Student Modal */}
      {regOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E5E9F0] rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9F0]">
              <h2 className="font-display text-lg font-bold text-[#10264A]">
                {lang === 'so' ? 'Diiwaangeli Arday Cusub' : 'Register New Student'}
              </h2>
              <button type="button" onClick={() => setRegOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F6F9] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'so' ? 'Magaca Ardayga' : 'Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E9F0] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={studentEmail}
                    onChange={(e) => setStudentEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E9F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">
                    {lang === 'so' ? 'Telefoonka' : 'Phone'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E9F0] rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  {lang === 'so' ? 'Koorsada' : 'Course'}
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E9F0] rounded-lg bg-white"
                >
                  {store.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} (${c.price})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">
                    {lang === 'so' ? 'Habka Lacagta' : 'Payment Method'}
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E9F0] rounded-lg bg-white"
                  >
                    {VALID_PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">
                    {lang === 'so' ? 'Xaaladda Lacagta' : 'Payment Status'}
                  </label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                    className="w-full px-3 py-2 text-xs border border-[#E5E9F0] rounded-lg bg-white"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E9F0]">
                <button type="button" onClick={() => setRegOpen(false)} className="px-4 py-2 text-xs font-semibold text-[#475569] bg-[#F4F6F9] rounded-lg cursor-pointer">
                  {lang === 'so' ? 'Xir' : 'Cancel'}
                </button>
                <button type="submit" disabled={busy} className="px-4 py-2 text-xs font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer">
                  {busy ? '...' : lang === 'so' ? 'Kaydi Ardayga' : 'Save Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Profile Modal */}
      {selectedProfileEmail && profileEnrollments.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E5E9F0] rounded-2xl max-w-2xl w-full p-6 space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-[#E5E9F0]">
              <div>
                <h2 className="font-display text-lg font-bold text-[#10264A]">
                  {profileEnrollments[0].studentName}
                </h2>
                <p className="text-xs font-mono text-[#64748B]">
                  {profileEnrollments[0].studentEmail} · {profileEnrollments[0].studentPhone}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedProfileEmail(null)} className="p-1.5 rounded-lg hover:bg-[#F4F6F9] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              {profileEnrollments.map((enr) => {
                const total = store.courses.find((c) => c.id === enr.courseId)?.lessons.length || 1;
                const pct = Math.min(100, Math.round((enr.completedLessonIds.length / total) * 100));
                return (
                  <div key={enr.id} className="p-4 rounded-xl bg-[#F4F6F9] border border-[#E5E9F0] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#10264A]">{enr.courseTitle}</p>
                      <StatusBadge status={enr.paymentStatus || 'Paid'} />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-[#475569]">
                      <span>Progress: <strong className="font-mono text-[#10264A]">{pct}%</strong></span>
                      <span>Quiz: <strong className="font-mono text-[#10264A]">{enr.quizTotal ? `${enr.quizScore}/${enr.quizTotal}` : '—'}</strong></span>
                      <span>Amount: <strong className="font-mono text-[#10264A]">${enr.amountPaid}</strong></span>
                      <span>Date: <strong className="font-mono text-[#10264A]">{formatShortDate(enr.enrolledAt)}</strong></span>
                    </div>
                    {enr.certificateId && (
                      <p className="text-xs font-mono text-[#20A66B] font-semibold">
                        Certificate: {enr.certificateId}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. COURSE MANAGEMENT MODULE                                        */
/* ------------------------------------------------------------------ */
export function CoursesModule({
  store,
  token,
  lang,
  onRefresh,
  onConfirm,
  onNotify,
}: AdminModuleProps) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Course | null>(null);
  const [creating, setCreating] = useState(false);
  const [page, setPage] = useState(1);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Waraabka Casriga');
  const [level, setLevel] = useState<'Beginner' | 'Advanced'>('Beginner');
  const [instructor, setInstructor] = useState('');
  const [duration, setDuration] = useState('4 Usbuuc');
  const [price, setPrice] = useState(49);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [published, setPublished] = useState(true);
  const [image, setImage] = useState('');
  const [previewVideoUrl, setPreviewVideoUrl] = useState('');
  const [previewRemoved, setPreviewRemoved] = useState(false);
  const [description, setDescription] = useState('');
  const [outcomesText, setOutcomesText] = useState('');
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [quizzes, setQuizzes] = useState<QuizQuestion[]>([]);
  const [busy, setBusy] = useState(false);

  const openEditor = (course?: Course) => {
    if (course) {
      setEditing(course);
      setCreating(false);
      setTitle(course.title);
      setCategory(course.category);
      setLevel(course.level || 'Beginner');
      setInstructor(course.instructor);
      setDuration(course.duration);
      setPrice(course.price);
      setDiscountPercent(course.discountPercent || 0);
      setPublished(course.published !== false);
      setImage(course.image);
      setPreviewVideoUrl(course.previewVideoUrl || '');
      setPreviewRemoved(Boolean(course.previewRemoved));
      setDescription(course.description);
      setOutcomesText(course.outcomes.join('\n'));
      setLessons(course.lessons.map((l) => ({ ...l })));
      setQuizzes((course.quizzes || []).map((q) => ({ ...q, options: [...q.options] })));
    } else {
      setEditing(null);
      setCreating(true);
      setTitle('');
      setCategory('Waraabka Casriga');
      setLevel('Beginner');
      setInstructor('Eng. Axmed Maxamed Khayre');
      setDuration('4 Usbuuc');
      setPrice(49);
      setDiscountPercent(0);
      setPublished(true);
      setImage('/src/assets/images/course_soil_hydrology_1796791165685.jpg');
      setPreviewVideoUrl('');
      setPreviewRemoved(false);
      setDescription('');
      setOutcomesText('Baro nidaamyada waraabka casriga ah\nXisaabi baahida biyaha dalagga');
      setLessons([
        {
          id: `l-${Date.now()}`,
          moduleTitle: 'Module 1: Hordhac',
          title: 'Casharka Koowaad',
          duration: '15:00',
          summary: 'Hordhaca koorsada',
          keyTakeaways: ['Aasaaska'],
        },
      ]);
      setQuizzes([]);
    }
  };

  const handleUpload = async (file: File, fieldKey: string, apply: (url: string, name: string) => void) => {
    setUploadingField(fieldKey);
    try {
      const { url, fileName } = await uploadAdminAsset(file, token);
      apply(url, fileName);
      onNotify(lang === 'so' ? 'Faylka waa la soo geliyay.' : 'Asset uploaded.');
    } catch (err) {
      onNotify((err as Error).message, 'err');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        title,
        category,
        level,
        instructor,
        duration,
        price: Number(price) || 0,
        discountPercent: Number(discountPercent) || 0,
        published,
        image,
        previewVideoUrl,
        previewRemoved,
        description,
        outcomes: outcomesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        lessons,
        quizzes,
      };
      const url = editing ? `/api/courses/${editing.id}` : '/api/courses';
      const method = editing ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error || 'Failed to save course', 'err');
      } else {
        onNotify(editing ? 'Course updated.' : 'Course created.');
        setEditing(null);
        setCreating(false);
        await onRefresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = (c: Course) => {
    onConfirm({
      title: lang === 'so' ? 'Tirtir Koorsada?' : 'Delete Course?',
      message: lang === 'so'
        ? `Ma hubtaa inaad tirtirto koorsada "${c.title}"?`
        : `Permanently remove "${c.title}" from the catalog?`,
      danger: true,
      confirmLabel: lang === 'so' ? 'Haa, Tirtir' : 'Delete Course',
      onConfirm: async () => {
        const res = await fetch(`/api/courses/${c.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          onNotify(lang === 'so' ? 'Koorsada waa la tirtiray.' : 'Course deleted.');
          await onRefresh();
        }
      },
    });
  };

  const togglePublish = async (c: Course) => {
    const res = await fetch(`/api/courses/${c.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ published: c.published === false }),
    });
    if (res.ok) {
      onNotify(c.published === false ? 'Course published.' : 'Course moved to draft.');
      await onRefresh();
    }
  };

  const filtered = store.courses.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
  });
  const paged = filtered.slice((page - 1) * 6, page * 6);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#10264A]">
            {lang === 'so' ? 'Maamulka Koorsooyinka' : 'Course Management'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'so'
              ? 'Abuur koorsooyin, casharro muuqaal ah, buugaag PDF ah, imtixaanno, iyo qiimo-dhimis'
              : 'Manage courses, modules, video lessons, PDF resources, quizzes, pricing, and publishing'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#20A66B] hover:bg-[#198C59] rounded-lg cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'so' ? 'Abuur Koorso Cusub' : 'Create Course'}</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white border border-[#E5E9F0] rounded-2xl p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={lang === 'so' ? 'Raadi koorso...' : 'Search courses...'}
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E5E9F0] rounded-lg"
          />
        </div>
      </div>

      {/* Course Table */}
      <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E9F0] text-[#64748B]">
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Koorsada' : 'Course'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Qaybta' : 'Category'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Casharro' : 'Lessons'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Qiimaha' : 'Price'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Xaaladda' : 'Status'}</th>
                <th className="py-2.5 text-right font-semibold">{lang === 'so' ? 'Ficil' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9F0]">
              {paged.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-[#10264A]">{c.title}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {c.instructor} · {c.studentsCount} {lang === 'so' ? 'arday' : 'students'}
                    </p>
                  </td>
                  <td className="py-3 pr-3 text-[#475569]">
                    {c.category} ({c.level || 'Beginner'})
                  </td>
                  <td className="py-3 pr-3 font-mono tabular-nums text-[#334155]">
                    {c.lessons.length}L · {c.quizzes?.length || 0}Q
                  </td>
                  <td className="py-3 pr-3 font-mono font-semibold text-[#10264A] tabular-nums">
                    ${c.price}
                    {c.discountPercent ? (
                      <span className="ml-1 text-[10px] text-[#20A66B]">(-{c.discountPercent}%)</span>
                    ) : null}
                  </td>
                  <td className="py-3 pr-3">
                    <button
                      type="button"
                      onClick={() => togglePublish(c)}
                      className="cursor-pointer"
                    >
                      <StatusBadge status={c.published === false ? 'Draft' : 'Published'} />
                    </button>
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditor(c)}
                        className="p-1.5 rounded-lg border border-[#E5E9F0] text-[#10264A] hover:bg-[#F4F6F9] cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c)}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={page}
          totalItems={filtered.length}
          pageSize={6}
          lang={lang}
          onPageChange={setPage}
        />
      </div>

      {/* Course Editor Modal */}
      {(creating || editing) && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E5E9F0] rounded-2xl max-w-4xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9F0]">
              <h2 className="font-display text-lg font-bold text-[#10264A]">
                {editing
                  ? `${lang === 'so' ? 'Wax ka beddel:' : 'Edit Course:'} ${editing.title}`
                  : lang === 'so'
                  ? 'Abuur Koorso Cusub'
                  : 'Create New Course'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setCreating(false);
                }}
                className="p-1.5 rounded-lg hover:bg-[#F4F6F9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#475569] mb-1">
                    {lang === 'so' ? 'Cinwaanka Koorsada' : 'Course Title'}
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#475569] mb-1">
                    {lang === 'so' ? 'Macallinka' : 'Instructor'}
                  </label>
                  <input
                    type="text"
                    required
                    value={instructor}
                    onChange={(e) => setInstructor(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#475569] mb-1">
                    {lang === 'so' ? 'Qaybta' : 'Category'}
                  </label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-medium text-[#475569] mb-1">Level</label>
                    <select
                      value={level}
                      onChange={(e) => setLevel(e.target.value as 'Beginner' | 'Advanced')}
                      className="w-full px-2 py-2 border border-[#E5E9F0] rounded-lg bg-white"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-[#475569] mb-1">Price ($)</label>
                    <input
                      type="number"
                      min={0}
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full px-2 py-2 border border-[#E5E9F0] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#475569] mb-1">Discount %</label>
                    <input
                      type="number"
                      min={0}
                      max={90}
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(Number(e.target.value))}
                      className="w-full px-2 py-2 border border-[#E5E9F0] rounded-lg font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-medium text-[#475569] mb-1">
                    {lang === 'so' ? 'Muddada' : 'Duration'}
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#475569] mb-1">
                    {lang === 'so' ? 'Sawirka Cover-ka (URL/Upload)' : 'Cover Image'}
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      className="flex-1 px-2.5 py-2 border border-[#E5E9F0] rounded-lg font-mono"
                    />
                    <label className="inline-flex items-center px-2.5 py-2 bg-[#F4F6F9] border border-[#E5E9F0] rounded-lg cursor-pointer hover:bg-[#E5E9F0]">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUpload(f, 'cover', (url) => setImage(url));
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block font-medium text-[#475569] mb-1">
                    {lang === 'so' ? 'Muuqaalka Hordhaca' : 'Intro Preview Video'}
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={previewVideoUrl}
                      onChange={(e) => setPreviewVideoUrl(e.target.value)}
                      placeholder="/uploads/... or https://..."
                      className="flex-1 px-2.5 py-2 border border-[#E5E9F0] rounded-lg font-mono"
                    />
                    <label className="inline-flex items-center px-2.5 py-2 bg-[#F4F6F9] border border-[#E5E9F0] rounded-lg cursor-pointer">
                      <Video className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUpload(f, 'previewVid', (url) => setPreviewVideoUrl(url));
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-[#10264A]">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                  />
                  <span>{lang === 'so' ? 'Daabac websaydhka (Published)' : 'Published on Public Catalog'}</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-[#475569]">
                  <input
                    type="checkbox"
                    checked={previewRemoved}
                    onChange={(e) => setPreviewRemoved(e.target.checked)}
                  />
                  <span>{lang === 'so' ? 'Ka saar muuqaalka hordhaca' : 'Hide preview player'}</span>
                </label>
                {uploadingField && <span className="text-[#20A66B] font-semibold">Uploading...</span>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#475569] mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#475569] mb-1">
                    {lang === 'so' ? 'Waxa laga baranayo (1 sadarba)' : 'Learning Outcomes (1 per line)'}
                  </label>
                  <textarea
                    rows={3}
                    value={outcomesText}
                    onChange={(e) => setOutcomesText(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg"
                  />
                </div>
              </div>

              {/* Modules & Lessons Builder */}
              <div className="border-t border-[#E5E9F0] pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#10264A]">
                    {lang === 'so' ? 'Cutubyada & Casharrada (Lessons & PDFs)' : 'Modules, Video Lessons & PDFs'}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setLessons((prev) => [
                        ...prev,
                        {
                          id: `l-${Date.now()}`,
                          moduleTitle: `Module ${prev.length + 1}`,
                          title: '',
                          duration: '15:00',
                          summary: '',
                          keyTakeaways: [],
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#E9F7F0] text-[#16794D] font-semibold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === 'so' ? 'Dar Cashar' : 'Add Lesson'}</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {lessons.map((l, idx) => (
                    <div key={l.id} className="p-3.5 rounded-xl bg-[#F4F6F9] border border-[#E5E9F0] space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[#10264A]">#{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => setLessons((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-red-600 hover:underline cursor-pointer"
                        >
                          {lang === 'so' ? 'Ka saar' : 'Remove'}
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Module Title"
                          value={l.moduleTitle || ''}
                          onChange={(e) =>
                            setLessons((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, moduleTitle: e.target.value } : item))
                            )
                          }
                          className="px-2.5 py-1.5 border border-[#E5E9F0] rounded-lg bg-white"
                        />
                        <input
                          type="text"
                          placeholder="Lesson Title"
                          value={l.title}
                          onChange={(e) =>
                            setLessons((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                            )
                          }
                          className="px-2.5 py-1.5 border border-[#E5E9F0] rounded-lg bg-white"
                        />
                        <input
                          type="text"
                          placeholder="15:00"
                          value={l.duration}
                          onChange={(e) =>
                            setLessons((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, duration: e.target.value } : item))
                            )
                          }
                          className="px-2.5 py-1.5 border border-[#E5E9F0] rounded-lg bg-white font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            placeholder="Lesson Video URL"
                            value={l.videoUrl || ''}
                            onChange={(e) =>
                              setLessons((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, videoUrl: e.target.value } : item))
                              )
                            }
                            className="flex-1 px-2.5 py-1.5 border border-[#E5E9F0] rounded-lg bg-white font-mono"
                          />
                          <label className="px-2 py-1.5 bg-white border border-[#E5E9F0] rounded-lg cursor-pointer">
                            <Video className="w-3.5 h-3.5" />
                            <input
                              type="file"
                              accept="video/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  handleUpload(f, `lv-${idx}`, (url) =>
                                    setLessons((prev) =>
                                      prev.map((item, i) => (i === idx ? { ...item, videoUrl: url } : item))
                                    )
                                  );
                                }
                              }}
                            />
                          </label>
                        </div>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            placeholder="Lesson PDF Resource URL"
                            value={l.resourceUrl || ''}
                            onChange={(e) =>
                              setLessons((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, resourceUrl: e.target.value } : item))
                              )
                            }
                            className="flex-1 px-2.5 py-1.5 border border-[#E5E9F0] rounded-lg bg-white font-mono"
                          />
                          <label className="px-2 py-1.5 bg-white border border-[#E5E9F0] rounded-lg cursor-pointer">
                            <FileText className="w-3.5 h-3.5" />
                            <input
                              type="file"
                              accept="application/pdf"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  handleUpload(f, `lp-${idx}`, (url, name) =>
                                    setLessons((prev) =>
                                      prev.map((item, i) =>
                                        i === idx ? { ...item, resourceUrl: url, resourceName: name } : item
                                      )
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

              {/* Quizzes Builder */}
              <div className="border-t border-[#E5E9F0] pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#10264A]">
                    {lang === 'so' ? 'Su’aalaha Imtixaanka (Quizzes)' : 'Course Quizzes'}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setQuizzes((prev) => [
                        ...prev,
                        {
                          id: `q-${Date.now()}`,
                          question: '',
                          options: ['Jawaab 1', 'Jawaab 2', 'Jawaab 3', 'Jawaab 4'],
                          correctIndex: 0,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#EEF2F7] text-[#10264A] font-semibold rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === 'so' ? 'Dar Su’aal' : 'Add Question'}</span>
                  </button>
                </div>

                {quizzes.map((q, qIdx) => (
                  <div key={q.id} className="p-3.5 rounded-xl bg-[#F4F6F9] border border-[#E5E9F0] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold">Q{qIdx + 1}</span>
                      <button
                        type="button"
                        onClick={() => setQuizzes((prev) => prev.filter((_, i) => i !== qIdx))}
                        className="text-red-600 hover:underline cursor-pointer"
                      >
                        {lang === 'so' ? 'Ka saar' : 'Remove'}
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Question text"
                      value={q.question}
                      onChange={(e) =>
                        setQuizzes((prev) =>
                          prev.map((item, i) => (i === qIdx ? { ...item, question: e.target.value } : item))
                        )
                      }
                      className="w-full px-2.5 py-1.5 border border-[#E5E9F0] rounded-lg bg-white"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-1.5">
                          <input
                            type="radio"
                            name={`corr-${q.id}`}
                            checked={q.correctIndex === oIdx}
                            onChange={() =>
                              setQuizzes((prev) =>
                                prev.map((item, i) => (i === qIdx ? { ...item, correctIndex: oIdx } : item))
                              )
                            }
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) =>
                              setQuizzes((prev) =>
                                prev.map((item, i) =>
                                  i === qIdx
                                    ? {
                                        ...item,
                                        options: item.options.map((o, oi) => (oi === oIdx ? e.target.value : o)),
                                      }
                                    : item
                                )
                              )
                            }
                            className="flex-1 px-2 py-1 border border-[#E5E9F0] rounded-lg bg-white"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E9F0]">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setCreating(false);
                  }}
                  className="px-4 py-2 font-semibold text-[#475569] bg-[#F4F6F9] rounded-lg cursor-pointer"
                >
                  {lang === 'so' ? 'Ka Noqo' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 font-semibold text-white bg-[#20A66B] hover:bg-[#198C59] rounded-lg cursor-pointer"
                >
                  {busy ? '...' : lang === 'so' ? 'Kaydi Koorsada' : 'Save Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. E-BOOK / PDF MANAGEMENT MODULE                                  */
/* ------------------------------------------------------------------ */
export function EbooksModule({
  store,
  token,
  lang,
  onRefresh,
  onConfirm,
  onNotify,
}: AdminModuleProps) {
  const [subTab, setSubTab] = useState<'catalog' | 'purchases'>('catalog');
  const [editing, setEditing] = useState<PdfResource | null>(null);
  const [creating, setCreating] = useState(false);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('Waraabka');
  const [pages, setPages] = useState(40);
  const [price, setPrice] = useState(12);
  const [image, setImage] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [previewVideoUrl, setPreviewVideoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [busy, setBusy] = useState(false);

  const openEditor = (item?: PdfResource) => {
    if (item) {
      setEditing(item);
      setCreating(false);
      setTitle(item.title);
      setSubtitle(item.subtitle);
      setCategory(item.category);
      setPages(item.pages);
      setPrice(item.price);
      setImage(item.image);
      setFileUrl(item.fileUrl || '');
      setFileName(item.fileName || '');
      setPreviewVideoUrl(item.previewVideoUrl || '');
      setDescription(item.description);
      setHighlightsText(item.highlights.join('\n'));
    } else {
      setEditing(null);
      setCreating(true);
      setTitle('');
      setSubtitle('Hage Farsamo · Khayre Institute');
      setCategory('Beeraha Casriga');
      setPages(45);
      setPrice(12);
      setImage('');
      setFileUrl('');
      setFileName('');
      setPreviewVideoUrl('');
      setDescription('');
      setHighlightsText('Tilmaamo wax-ku-ool ah\nShaxda xisaabaadka beerta');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        title,
        subtitle,
        category,
        pages: Number(pages) || 20,
        price: Number(price) || 0,
        image,
        fileUrl,
        fileName,
        previewVideoUrl,
        description,
        highlights: highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
      };
      const res = await fetch(editing ? `/api/pdfs/${editing.id}` : '/api/pdfs', {
        method: editing ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        onNotify(editing ? 'E-Book updated.' : 'E-Book published.');
        setEditing(null);
        setCreating(false);
        await onRefresh();
      } else {
        const d = await res.json();
        onNotify(d.error || 'Error saving PDF', 'err');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = (item: PdfResource) => {
    onConfirm({
      title: lang === 'so' ? 'Tirtir Buugga PDF?' : 'Delete E-Book?',
      message: lang === 'so'
        ? `Ma hubtaa inaad tirtirto "${item.title}"?`
        : `Permanently delete "${item.title}"?`,
      danger: true,
      confirmLabel: lang === 'so' ? 'Haa, Tirtir' : 'Delete',
      onConfirm: async () => {
        const res = await fetch(`/api/pdfs/${item.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          onNotify(lang === 'so' ? 'Buugga waa la tirtiray.' : 'E-Book deleted.');
          await onRefresh();
        }
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#10264A]">
            {lang === 'so' ? 'Maamulka Buugaagta PDF (E-Books)' : 'E-Book & PDF Store Management'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'so'
              ? 'Soo geli buugaag PDF ah, muuqaal hordhac ah, iyo la socodka iibsashada'
              : 'Upload PDF guides, preview videos, pricing, and monitor digital purchases'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#20A66B] hover:bg-[#198C59] rounded-lg cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'so' ? 'Ku dar Buug PDF' : 'Add E-Book'}</span>
        </button>
      </div>

      <div className="inline-flex p-1 bg-white border border-[#E5E9F0] rounded-xl gap-1">
        <button
          type="button"
          onClick={() => setSubTab('catalog')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
            subTab === 'catalog' ? 'bg-[#10264A] text-white' : 'text-[#475569]'
          }`}
        >
          {lang === 'so' ? `Buugaagta (${store.pdfResources.length})` : `Catalog (${store.pdfResources.length})`}
        </button>
        <button
          type="button"
          onClick={() => setSubTab('purchases')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
            subTab === 'purchases' ? 'bg-[#10264A] text-white' : 'text-[#475569]'
          }`}
        >
          {lang === 'so' ? `Iibsashada (${store.pdfPurchases.length})` : `Purchases (${store.pdfPurchases.length})`}
        </button>
      </div>

      {subTab === 'catalog' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {store.pdfResources.map((p) => (
            <div key={p.id} className="bg-white border border-[#E5E9F0] rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>{p.category} · {p.pages}p</span>
                  <span className="font-mono font-bold text-[#10264A] text-sm">${p.price}</span>
                </div>
                <h3 className="font-display text-base font-bold text-[#10264A]">{p.title}</h3>
                <p className="text-xs text-[#64748B] line-clamp-2">{p.description}</p>
                {p.fileUrl && (
                  <p className="text-[11px] font-mono text-[#20A66B] truncate">
                    PDF: {p.fileName || p.fileUrl}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#E5E9F0]">
                {p.fileUrl ? (
                  <a
                    href={p.fileUrl}
                    download={p.fileName || `${p.id}.pdf`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#20A66B] hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </a>
                ) : (
                  <span className="text-[11px] text-[#64748B]">Generated summary</span>
                )}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditor(p)}
                    className="p-1.5 rounded-lg border border-[#E5E9F0] text-[#10264A] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="p-1.5 rounded-lg border border-red-200 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E9F0] text-[#64748B]">
                <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Iibsadaha' : 'Buyer'}</th>
                <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Buugga' : 'E-Book'}</th>
                <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Qaabka' : 'Gateway'}</th>
                <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Qiimaha' : 'Amount'}</th>
                <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Xaaladda' : 'Status'}</th>
                <th className="py-2 font-semibold">{lang === 'so' ? 'Taariikhda' : 'Date'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9F0]">
              {store.pdfPurchases.map((ord) => (
                <tr key={ord.id}>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-[#10264A]">{ord.buyerName}</p>
                    <p className="text-[11px] font-mono text-[#64748B]">{ord.buyerEmail}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-[#1E293B]">{ord.resourceTitle}</td>
                  <td className="py-2.5 pr-3 text-[#475569]">{ord.paymentMethod}</td>
                  <td className="py-2.5 pr-3 font-mono font-semibold text-[#10264A]">${ord.amountPaid}</td>
                  <td className="py-2.5 pr-3"><StatusBadge status={ord.paymentStatus || 'Paid'} /></td>
                  <td className="py-2.5 font-mono text-[#64748B]">{formatShortDate(ord.purchasedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(creating || editing) && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E5E9F0] rounded-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9F0]">
              <h2 className="font-display text-lg font-bold text-[#10264A]">
                {editing ? editing.title : lang === 'so' ? 'Buug PDF Cusub' : 'Add E-Book'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setCreating(false);
                }}
                className="p-1.5 rounded-lg hover:bg-[#F4F6F9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#475569] mb-1">Title</label>
                  <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
                </div>
                <div>
                  <label className="block font-medium text-[#475569] mb-1">Category</label>
                  <input type="text" required value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block font-medium text-[#475569] mb-1">Price ($)</label>
                  <input type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
                </div>
                <div className="col-span-1">
                  <label className="block font-medium text-[#475569] mb-1">Pages</label>
                  <input type="number" min={1} value={pages} onChange={(e) => setPages(Number(e.target.value))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
                </div>
                <div className="col-span-1">
                  <label className="block font-medium text-[#475569] mb-1">Subtitle</label>
                  <input type="text" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#475569] mb-1">PDF File (Upload/URL)</label>
                  <div className="flex gap-1.5">
                    <input type="text" value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} className="flex-1 px-2.5 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
                    <label className="px-2.5 py-2 bg-[#F4F6F9] border border-[#E5E9F0] rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          try {
                            const res = await uploadAdminAsset(f, token);
                            setFileUrl(res.url);
                            setFileName(res.fileName);
                            onNotify('PDF uploaded.');
                          } catch (err) {
                            onNotify((err as Error).message, 'err');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block font-medium text-[#475569] mb-1">Cover Image (Upload/URL)</label>
                  <div className="flex gap-1.5">
                    <input type="text" value={image} onChange={(e) => setImage(e.target.value)} className="flex-1 px-2.5 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
                    <label className="px-2.5 py-2 bg-[#F4F6F9] border border-[#E5E9F0] rounded-lg cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          try {
                            const res = await uploadAdminAsset(f, token);
                            setImage(res.url);
                            onNotify('Cover uploaded.');
                          } catch (err) {
                            onNotify((err as Error).message, 'err');
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#475569] mb-1">Preview Video URL</label>
                <input type="text" value={previewVideoUrl} onChange={(e) => setPreviewVideoUrl(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
              </div>
              <div>
                <label className="block font-medium text-[#475569] mb-1">Description</label>
                <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              </div>
              <div>
                <label className="block font-medium text-[#475569] mb-1">Highlights (1 per line)</label>
                <textarea rows={2} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E9F0]">
                <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="px-4 py-2 font-semibold text-[#475569] bg-[#F4F6F9] rounded-lg cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={busy} className="px-4 py-2 font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer">
                  {busy ? '...' : lang === 'so' ? 'Kaydi Buugga' : 'Save E-Book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. FINANCE & PAYMENTS MODULE                                       */
/* ------------------------------------------------------------------ */
export function FinanceModule({
  store,
  token,
  lang,
  onRefresh,
  onConfirm,
  onNotify,
}: AdminModuleProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | PaymentStatus>('ALL');
  const [gatewayFilter, setGatewayFilter] = useState<'ALL' | PaymentMethod>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [manualOpen, setManualOpen] = useState(false);

  // Manual payment form
  const [type, setType] = useState<PaymentTransaction['type']>('Course');
  const [itemTitle, setItemTitle] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('EVC Plus');
  const [amount, setAmount] = useState(49);
  const [busy, setBusy] = useState(false);

  const transactions = store.transactions || [];
  const paidSum = transactions.filter((t) => t.status === 'Paid').reduce((s, t) => s + t.amount, 0);
  const pendingSum = transactions.filter((t) => t.status === 'Pending').reduce((s, t) => s + t.amount, 0);
  const refundedSum = transactions
    .filter((t) => t.status === 'Refunded' || t.status === 'Failed')
    .reduce((s, t) => s + t.amount, 0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      const mS = statusFilter === 'ALL' || t.status === statusFilter;
      const mG = gatewayFilter === 'ALL' || t.paymentMethod === gatewayFilter;
      const mQ =
        !q ||
        t.referenceCode.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        t.itemTitle.toLowerCase().includes(q);
      return mS && mG && mQ;
    });
  }, [transactions, statusFilter, gatewayFilter, search]);

  const paged = filtered.slice((page - 1) * 10, page * 10);

  const updateTxStatus = async (tx: PaymentTransaction, status: PaymentStatus) => {
    const run = async () => {
      const res = await fetch(`/api/admin/transactions/${tx.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        onNotify(`${tx.referenceCode} -> ${status}`);
        await onRefresh();
      } else {
        const d = await res.json();
        onNotify(d.error || 'Update failed', 'err');
      }
    };

    if (status === 'Refunded' || status === 'Failed') {
      onConfirm({
        title: status === 'Refunded' ? 'Confirm Refund?' : 'Mark Payment Failed?',
        message: `Update ${tx.referenceCode} ($${tx.amount} · ${tx.customerName}) to ${status}? Access to gated materials will be revoked.`,
        danger: true,
        confirmLabel: status,
        onConfirm: run,
      });
    } else {
      await run();
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type,
          itemTitle,
          customerName,
          customerEmail,
          customerPhone,
          paymentMethod,
          amount: Number(amount) || 0,
          status: 'Paid',
        }),
      });
      if (res.ok) {
        onNotify('Payment recorded.');
        setManualOpen(false);
        setItemTitle('');
        setCustomerName('');
        setCustomerEmail('');
        setCustomerPhone('');
        await onRefresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#10264A]">
            {lang === 'so' ? 'Maaliyadda & Xaqiijinta Lacagaha' : 'Finance & Payments'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'so'
              ? 'Xaqiijinta lacag-bixinta, EVC Plus, Zaad, Sahal, E-Dahab, Mastercard & Visa'
              : 'Payment verification, refunds, and financial ledger across all supported gateways'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#10264A] bg-white border border-[#E5E9F0] rounded-lg cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{lang === 'so' ? 'Daabac (PDF)' : 'Print PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'khayre-finance-ledger.csv',
                ['Reference', 'Type', 'Item', 'Customer', 'Email', 'Gateway', 'Amount ($)', 'Status', 'Date'],
                filtered.map((t) => [
                  t.referenceCode,
                  t.type,
                  t.itemTitle,
                  t.customerName,
                  t.customerEmail,
                  t.paymentMethod,
                  t.amount,
                  t.status,
                  formatShortDate(t.createdAt),
                ])
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#10264A] bg-white border border-[#E5E9F0] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setManualOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'so' ? 'Diiwaangeli Lacag' : 'Record Payment'}</span>
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5">
          <p className="text-xs text-[#64748B]">{lang === 'so' ? 'Dakhliga La Xaqiijiyay (Paid)' : 'Verified Paid Revenue'}</p>
          <p className="font-display text-2xl font-bold text-[#20A66B] tabular-nums mt-1">${paidSum.toLocaleString()}</p>
        </div>
        <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5">
          <p className="text-xs text-[#64748B]">{lang === 'so' ? 'Lacagaha Sugaya (Pending)' : 'Pending Verification'}</p>
          <p className="font-display text-2xl font-bold text-[#9A7000] tabular-nums mt-1">${pendingSum.toLocaleString()}</p>
        </div>
        <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5">
          <p className="text-xs text-[#64748B]">{lang === 'so' ? 'Celinta & Fashilmay' : 'Failed / Refunded'}</p>
          <p className="font-display text-2xl font-bold text-red-600 tabular-nums mt-1">${refundedSum.toLocaleString()}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5E9F0] rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={lang === 'so' ? 'Raadi tixraac, macmiil, ama shey...' : 'Search reference, customer, or item...'}
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E5E9F0] rounded-lg"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'ALL' | PaymentStatus);
            setPage(1);
          }}
          className="px-3 py-2 text-xs border border-[#E5E9F0] rounded-lg bg-white"
        >
          <option value="ALL">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
        <select
          value={gatewayFilter}
          onChange={(e) => {
            setGatewayFilter(e.target.value as 'ALL' | PaymentMethod);
            setPage(1);
          }}
          className="px-3 py-2 text-xs border border-[#E5E9F0] rounded-lg bg-white"
        >
          <option value="ALL">All Gateways</option>
          {VALID_PAYMENT_METHODS.map((pm) => (
            <option key={pm} value={pm}>
              {pm}
            </option>
          ))}
        </select>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E9F0] text-[#64748B]">
                <th className="py-2.5 pr-3 font-semibold">Ref</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Macmiilka' : 'Customer'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Adeegga' : 'Item'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Habka' : 'Gateway'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Qiimaha' : 'Amount'}</th>
                <th className="py-2.5 pr-3 font-semibold">{lang === 'so' ? 'Xaaladda' : 'Status'}</th>
                <th className="py-2.5 text-right font-semibold">{lang === 'so' ? 'Xaqiijin' : 'Verify / Refund'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9F0]">
              {paged.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#F8FAFC]">
                  <td className="py-3 pr-3 font-mono text-[11px] font-semibold text-[#10264A] whitespace-nowrap">
                    {tx.referenceCode}
                    <span className="block text-[10px] font-normal text-[#64748B]">{formatShortDate(tx.createdAt)}</span>
                  </td>
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-[#1E293B]">{tx.customerName}</p>
                    <p className="text-[11px] font-mono text-[#64748B]">{tx.customerPhone || tx.customerEmail}</p>
                  </td>
                  <td className="py-3 pr-3 text-[#334155] max-w-[170px] truncate">
                    {tx.type} · {tx.itemTitle}
                  </td>
                  <td className="py-3 pr-3 text-[#475569] whitespace-nowrap">{tx.paymentMethod}</td>
                  <td className="py-3 pr-3 font-mono font-bold text-[#10264A] tabular-nums">${tx.amount}</td>
                  <td className="py-3 pr-3"><StatusBadge status={tx.status} /></td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      {tx.status !== 'Paid' && (
                        <button
                          type="button"
                          onClick={() => updateTxStatus(tx, 'Paid')}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-[#E9F7F0] text-[#16794D] rounded-md cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          <span>Verify</span>
                        </button>
                      )}
                      {tx.status === 'Paid' && (
                        <button
                          type="button"
                          onClick={() => updateTxStatus(tx, 'Refunded')}
                          className="px-2 py-1 text-[11px] font-semibold bg-red-50 text-red-700 rounded-md cursor-pointer"
                        >
                          Refund
                        </button>
                      )}
                      {tx.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => updateTxStatus(tx, 'Failed')}
                          className="px-2 py-1 text-[11px] font-semibold bg-[#F4F6F9] text-[#475569] rounded-md cursor-pointer"
                        >
                          Fail
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar page={page} totalItems={filtered.length} pageSize={10} lang={lang} onPageChange={setPage} />
      </div>

      {/* Record Manual Payment Modal */}
      {manualOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E5E9F0] rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9F0]">
              <h2 className="font-display text-lg font-bold text-[#10264A]">
                {lang === 'so' ? 'Diiwaangeli Lacag-bixin' : 'Record Manual Payment'}
              </h2>
              <button type="button" onClick={() => setManualOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F6F9] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleManualSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#475569] mb-1">Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value as PaymentTransaction['type'])} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg bg-white">
                    <option value="Course">Course</option>
                    <option value="E-Book">E-Book</option>
                    <option value="Consultation">Consultation</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#475569] mb-1">Amount ($)</label>
                  <input type="number" min={0} required value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#475569] mb-1">Item / Description</label>
                <input type="text" required value={itemTitle} onChange={(e) => setItemTitle(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              </div>
              <div>
                <label className="block font-medium text-[#475569] mb-1">Customer Name</label>
                <input type="text" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="email" required placeholder="Email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
                <input type="tel" placeholder="Phone" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              </div>
              <div>
                <label className="block font-medium text-[#475569] mb-1">Gateway</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg bg-white">
                  {VALID_PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>{pm}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E9F0]">
                <button type="button" onClick={() => setManualOpen(false)} className="px-4 py-2 font-semibold text-[#475569] bg-[#F4F6F9] rounded-lg cursor-pointer">Cancel</button>
                <button type="submit" disabled={busy} className="px-4 py-2 font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer">{busy ? '...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. CONSULTATION MANAGEMENT MODULE                                  */
/* ------------------------------------------------------------------ */
export function ConsultationsModule({
  store,
  token,
  lang,
  onRefresh,
  onConfirm,
  onNotify,
}: AdminModuleProps) {
  const [subTab, setSubTab] = useState<'bookings' | 'consultants'>('bookings');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [editingCons, setEditingCons] = useState<Consultant | null>(null);
  const [creatingCons, setCreatingCons] = useState(false);

  // Consultant form
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [experienceYears, setExperienceYears] = useState(6);
  const [fee, setFee] = useState(35);
  const [location, setLocation] = useState('Garowe, Puntland, Somalia (Toos / Online)');
  const [image, setImage] = useState('');
  const [bio, setBio] = useState('');
  const [daysText, setDaysText] = useState('Sabti, Axad, Isniin, Arbaco');
  const [busy, setBusy] = useState(false);

  const openConsEditor = (c?: Consultant) => {
    if (c) {
      setEditingCons(c);
      setCreatingCons(false);
      setName(c.name);
      setSpecialty(c.specialty);
      setExperienceYears(c.experienceYears);
      setFee(c.fee);
      setLocation(c.location);
      setImage(c.image || '');
      setBio(c.bio);
      setDaysText(c.availableDays.join(', '));
    } else {
      setEditingCons(null);
      setCreatingCons(true);
      setName('');
      setSpecialty('Agronomist & Smart Irrigation');
      setExperienceYears(6);
      setFee(35);
      setLocation('Garowe, Puntland, Somalia (Toos / Online)');
      setImage('/src/assets/images/consultant_eng_axmed_1796791165882.jpg');
      setBio('');
      setDaysText('Sabti, Axad, Isniin, Arbaco');
    }
  };

  const updateBookingStatus = async (b: Booking, status: Booking['status']) => {
    const res = await fetch(`/api/bookings/${b.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      onNotify(`${b.referenceCode} -> ${status}`);
      await onRefresh();
    }
  };

  const deleteBooking = (b: Booking) => {
    onConfirm({
      title: lang === 'so' ? 'Tirtir Ballanta?' : 'Delete Booking?',
      message: `${b.referenceCode} — ${b.clientName} (${b.date} ${b.timeSlot})`,
      danger: true,
      confirmLabel: lang === 'so' ? 'Tirtir' : 'Delete',
      onConfirm: async () => {
        const res = await fetch(`/api/bookings/${b.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          onNotify('Booking deleted.');
          await onRefresh();
        }
      },
    });
  };

  const saveConsultant = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        name,
        specialty,
        experienceYears: Number(experienceYears) || 5,
        fee: Number(fee) || 35,
        location,
        image,
        bio,
        availableDays: daysText.split(',').map((s) => s.trim()).filter(Boolean),
      };
      const res = await fetch(
        editingCons ? `/api/consultants/${editingCons.id}` : '/api/consultants',
        {
          method: editingCons ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );
      if (res.ok) {
        onNotify(editingCons ? 'Consultant updated.' : 'Consultant added.');
        setEditingCons(null);
        setCreatingCons(false);
        await onRefresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const deleteConsultant = (c: Consultant) => {
    onConfirm({
      title: lang === 'so' ? 'Ka saar Khabiirka?' : 'Remove Consultant?',
      message: `${c.name} (${c.specialty})`,
      danger: true,
      confirmLabel: lang === 'so' ? 'Ka saar' : 'Remove',
      onConfirm: async () => {
        const res = await fetch(`/api/consultants/${c.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          onNotify('Consultant removed.');
          await onRefresh();
        }
      },
    });
  };

  const filteredBookings = store.bookings.filter(
    (b) => statusFilter === 'ALL' || b.status === statusFilter
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#10264A]">
            {lang === 'so' ? 'Maamulka La-talinta & Ballamaha' : 'Consultation Management'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'so'
              ? 'Jadwalka ballamaha Online/Zoom & Tooska ah iyo khubarada la-taliyayaasha'
              : 'Manage online/Zoom and in-person appointments, reference codes, and specialist profiles'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'khayre-consultations.csv',
                ['Ref', 'Client', 'Phone', 'Consultant', 'Date', 'Time', 'Format', 'Fee', 'Status'],
                filteredBookings.map((b) => [
                  b.referenceCode,
                  b.clientName,
                  b.clientPhone,
                  b.consultantName,
                  b.date,
                  b.timeSlot,
                  b.format,
                  b.amount,
                  b.status,
                ])
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#10264A] bg-white border border-[#E5E9F0] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => openConsEditor()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{lang === 'so' ? 'Ku dar La-taliye' : 'Add Consultant'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 bg-white border border-[#E5E9F0] rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setSubTab('bookings')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              subTab === 'bookings' ? 'bg-[#10264A] text-white' : 'text-[#475569]'
            }`}
          >
            {lang === 'so' ? `Ballamaha (${store.bookings.length})` : `Bookings (${store.bookings.length})`}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('consultants')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
              subTab === 'consultants' ? 'bg-[#10264A] text-white' : 'text-[#475569]'
            }`}
          >
            {lang === 'so' ? `Khubarada (${store.consultants.length})` : `Consultants (${store.consultants.length})`}
          </button>
        </div>

        {subTab === 'bookings' && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-[#E5E9F0] rounded-lg bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="La Xaqiijiyay">La Xaqiijiyay</option>
            <option value="La Dhammeeyay">La Dhammeeyay</option>
            <option value="La Baajiyay">La Baajiyay</option>
          </select>
        )}
      </div>

      {subTab === 'bookings' ? (
        <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E9F0] text-[#64748B]">
                <th className="py-2 pr-3 font-semibold">Ref</th>
                <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Macmiilka' : 'Client'}</th>
                <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Khabiirka' : 'Consultant'}</th>
                <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Taariikh & Saacad' : 'Schedule'}</th>
                <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Qaabka' : 'Format'}</th>
                <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Xaaladda' : 'Status'}</th>
                <th className="py-2 text-right font-semibold">{lang === 'so' ? 'Maaree' : 'Manage'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9F0]">
              {filteredBookings.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 pr-3 font-mono font-semibold text-[#10264A] whitespace-nowrap">
                    {b.referenceCode}
                  </td>
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-[#1E293B]">{b.clientName}</p>
                    <p className="text-[11px] font-mono text-[#64748B]">{b.clientPhone}</p>
                  </td>
                  <td className="py-3 pr-3 text-[#334155]">{b.consultantName}</td>
                  <td className="py-3 pr-3 font-mono tabular-nums text-[#10264A]">
                    {b.date} · {b.timeSlot}
                  </td>
                  <td className="py-3 pr-3 text-[#475569]">{b.format}</td>
                  <td className="py-3 pr-3"><StatusBadge status={b.status} /></td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <select
                        value={b.status}
                        onChange={(e) => updateBookingStatus(b, e.target.value as Booking['status'])}
                        className="px-2 py-1 text-[11px] border border-[#E5E9F0] rounded-md bg-white"
                      >
                        <option value="La Xaqiijiyay">La Xaqiijiyay</option>
                        <option value="La Dhammeeyay">La Dhammeeyay</option>
                        <option value="La Baajiyay">La Baajiyay</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteBooking(b)}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {store.consultants.map((c) => (
            <div key={c.id} className="bg-white border border-[#E5E9F0] rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#20A66B]">{c.specialty}</span>
                  <span className="font-mono font-bold text-[#10264A]">${c.fee}</span>
                </div>
                <h3 className="font-display text-base font-bold text-[#10264A]">{c.name}</h3>
                <p className="text-xs text-[#64748B]">{c.bio}</p>
                <p className="text-[11px] text-[#475569]">
                  {c.experienceYears} yrs · {c.availableDays.join(', ')}
                </p>
              </div>
              <div className="flex items-center justify-end gap-1.5 pt-3 border-t border-[#E5E9F0]">
                <button
                  type="button"
                  onClick={() => openConsEditor(c)}
                  className="p-1.5 rounded-lg border border-[#E5E9F0] text-[#10264A] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteConsultant(c)}
                  className="p-1.5 rounded-lg border border-red-200 text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(creatingCons || editingCons) && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E5E9F0] rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9F0]">
              <h2 className="font-display text-lg font-bold text-[#10264A]">
                {editingCons ? editingCons.name : lang === 'so' ? 'Ku dar Khabiir Cusub' : 'Add Consultant'}
              </h2>
              <button type="button" onClick={() => { setEditingCons(null); setCreatingCons(false); }} className="p-1.5 rounded-lg hover:bg-[#F4F6F9] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={saveConsultant} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
                <input type="text" required placeholder="Specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
                <input type="number" min={1} placeholder="Experience Years" value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
                <input type="number" min={0} placeholder="Session Fee ($)" value={fee} onChange={(e) => setFee(Number(e.target.value))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
              </div>
              <input type="text" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              <input type="text" placeholder="Available Days (comma separated)" value={daysText} onChange={(e) => setDaysText(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              <div className="flex gap-1.5">
                <input type="text" placeholder="Photo URL" value={image} onChange={(e) => setImage(e.target.value)} className="flex-1 px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
                <label className="px-3 py-2 bg-[#F4F6F9] border border-[#E5E9F0] rounded-lg cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const res = await uploadAdminAsset(f, token);
                      setImage(res.url);
                    }}
                  />
                </label>
              </div>
              <textarea rows={3} placeholder="Bio" value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E9F0]">
                <button type="button" onClick={() => { setEditingCons(null); setCreatingCons(false); }} className="px-4 py-2 font-semibold text-[#475569] bg-[#F4F6F9] rounded-lg cursor-pointer">Cancel</button>
                <button type="submit" disabled={busy} className="px-4 py-2 font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer">{busy ? '...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
