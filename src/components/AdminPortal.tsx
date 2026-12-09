import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import type {
  AdminPermission,
  AdminStorePayload,
  Language,
  PageRoute,
} from '../types';
import {
  ADMIN_NAV_ITEMS,
  type ConfirmRequest,
  ConfirmModal,
  type SessionAdminUser,
} from './admin/adminConfig';
import {
  ConsultationsModule,
  CoursesModule,
  DashboardModule,
  EbooksModule,
  FinanceModule,
  StudentsModule,
} from './admin/AdminModulesA';
import {
  CertificatesModule,
  CmsModule,
  MessagesModule,
  ProjectsModule,
  ReportsModule,
  SettingsSecurityModule,
} from './admin/AdminModulesB';

interface AdminPortalProps {
  lang: Language;
  onChangeLang?: (lang: Language) => void;
  onPublicRefresh: () => Promise<void> | void;
  onNavigatePublic?: (page: PageRoute) => void;
}

export function AdminPortal({
  lang,
  onChangeLang,
  onPublicRefresh,
  onNavigatePublic,
}: AdminPortalProps) {
  // Token kept strictly in React state memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<SessionAdminUser | null>(null);
  const [configured, setConfigured] = useState<boolean>(true);
  const [booting, setBooting] = useState(true);
  const [store, setStore] = useState<AdminStorePayload | null>(null);

  // Navigation & shell UI state
  const [activeTab, setActiveTab] = useState<AdminPermission>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Feedback & confirmation modal
  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'err' } | null>(null);
  const [confirmReq, setConfirmReq] = useState<ConfirmRequest | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Auth forms
  const [authName, setAuthName] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [totpStep, setTotpStep] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const notify = useCallback((msg: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ msg, kind });
    window.setTimeout(() => {
      setToast((cur) => (cur?.msg === msg ? null : cur));
    }, 3600);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/admin/status');
        if (res.ok && active) {
          const data = await res.json();
          setConfigured(Boolean(data.configured));
        }
      } catch {
        // Preserve default state
      } finally {
        if (active) setBooting(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const refreshAdminStore = useCallback(
    async (overrideToken?: string) => {
      const authToken = overrideToken || token;
      if (!authToken) return;
      try {
        const [dataRes, statusRes] = await Promise.all([
          fetch('/api/admin/data', { headers: { Authorization: `Bearer ${authToken}` } }),
          fetch('/api/admin/status', { headers: { Authorization: `Bearer ${authToken}` } }),
        ]);
        if (dataRes.status === 401 || statusRes.status === 401) {
          setToken(null);
          setCurrentUser(null);
          setStore(null);
          return;
        }
        if (dataRes.ok) {
          const payload = (await dataRes.json()) as AdminStorePayload;
          setStore(payload);
        }
        if (statusRes.ok) {
          const st = await statusRes.json();
          if (st.user) setCurrentUser(st.user as SessionAdminUser);
        }
        await onPublicRefresh();
      } catch {
        // Ignore transient error
      }
    },
    [token, onPublicRefresh]
  );

  const allowedNavItems = useMemo(() => {
    if (!currentUser) return [];
    return ADMIN_NAV_ITEMS.filter((item) => currentUser.permissions.includes(item.id));
  }, [currentUser]);

  useEffect(() => {
    if (
      currentUser &&
      allowedNavItems.length > 0 &&
      !currentUser.permissions.includes(activeTab)
    ) {
      setActiveTab(allowedNavItems[0].id);
    }
  }, [currentUser, allowedNavItems, activeTab]);

  // Grouped nav items for clean SaaS sidebar sections
  const navGroups = useMemo(() => {
    const groups: { label: string; items: typeof allowedNavItems }[] = [];
    for (const item of allowedNavItems) {
      const grpLabel = lang === 'so' ? item.groupSo : item.groupEn;
      let existing = groups.find((g) => g.label === grpLabel);
      if (!existing) {
        existing = { label: grpLabel, items: [] };
        groups.push(existing);
      }
      existing.items.push(item);
    }
    return groups;
  }, [allowedNavItems, lang]);

  // Real notifications derived from live database store
  const notifications = useMemo(() => {
    if (!store) return [];
    const items: { id: string; tab: AdminPermission; title: string; count: number }[] = [];
    const pendingPay = (store.transactions || []).filter((t) => t.status === 'Pending').length;
    const unreadMsg = store.contactMessages.filter((m) => (m.status || 'Unread') === 'Unread').length;
    const confirmedBk = store.bookings.filter((b) => b.status === 'La Xaqiijiyay').length;

    if (pendingPay > 0 && currentUser?.permissions.includes('finance')) {
      items.push({
        id: 'notif-pay',
        tab: 'finance',
        title: lang === 'so' ? 'Lacag-bixino sugaya xaqiijin' : 'Pending payment verifications',
        count: pendingPay,
      });
    }
    if (unreadMsg > 0 && currentUser?.permissions.includes('messages')) {
      items.push({
        id: 'notif-msg',
        tab: 'messages',
        title: lang === 'so' ? 'Fariimo aan wali la akhrin' : 'Unread customer inquiries',
        count: unreadMsg,
      });
    }
    if (confirmedBk > 0 && currentUser?.permissions.includes('consultations')) {
      items.push({
        id: 'notif-bk',
        tab: 'consultations',
        title: lang === 'so' ? 'Ballamo la-talin oo diyaar ah' : 'Upcoming confirmed consultations',
        count: confirmedBk,
      });
    }
    return items;
  }, [store, currentUser, lang]);

  const totalAlerts = notifications.reduce((s, n) => s + n.count, 0);

  // Global search results across accessible sections
  const searchMatches = useMemo(() => {
    if (!store || !currentUser) return [];
    const q = globalSearch.trim().toLowerCase();
    if (q.length < 2) return [];
    const hits: { label: string; sub: string; tab: AdminPermission }[] = [];

    if (currentUser.permissions.includes('courses')) {
      store.courses
        .filter((c) => c.title.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((c) => hits.push({ label: c.title, sub: 'Course', tab: 'courses' }));
    }
    if (currentUser.permissions.includes('students')) {
      store.enrollments
        .filter((e) => e.studentName.toLowerCase().includes(q) || e.studentEmail.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((e) => hits.push({ label: e.studentName, sub: e.courseTitle, tab: 'students' }));
    }
    if (currentUser.permissions.includes('finance')) {
      (store.transactions || [])
        .filter((t) => t.referenceCode.toLowerCase().includes(q) || t.customerName.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((t) => hits.push({ label: `${t.referenceCode} · ${t.customerName}`, sub: `$${t.amount} (${t.status})`, tab: 'finance' }));
    }
    if (currentUser.permissions.includes('consultations')) {
      store.bookings
        .filter((b) => b.clientName.toLowerCase().includes(q) || b.referenceCode.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((b) => hits.push({ label: b.clientName, sub: `${b.date} · ${b.consultantName}`, tab: 'consultations' }));
    }
    if (currentUser.permissions.includes('projects')) {
      store.projects
        .filter((p) => p.title.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((p) => hits.push({ label: p.title, sub: p.location, tab: 'projects' }));
    }
    return hits;
  }, [store, currentUser, globalSearch]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: authName || 'Super Admin',
          username: authUsername,
          email: authEmail,
          password: authPassword,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setAuthError(d.error || 'Setup failed.');
      } else {
        setConfigured(true);
        setToken(d.token);
        setCurrentUser(d.user as SessionAdminUser);
        setStore(d.data as AdminStorePayload);
        setAuthPassword('');
      }
    } catch {
      setAuthError('Server connection error.');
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
          username: authUsername,
          password: authPassword,
          totpCode: totpStep ? totpCode : undefined,
        }),
      });
      const d = await res.json();
      if (d.requires2FA) {
        setTotpStep(true);
        setAuthBusy(false);
        return;
      }
      if (!res.ok) {
        setAuthError(d.error || 'Invalid credentials.');
      } else {
        setToken(d.token);
        setCurrentUser(d.user as SessionAdminUser);
        setStore(d.data as AdminStorePayload);
        setAuthPassword('');
        setTotpCode('');
        setTotpStep(false);
      }
    } catch {
      setAuthError('Server connection error.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network failure on logout
      }
    }
    setToken(null);
    setCurrentUser(null);
    setStore(null);
    setProfileOpen(false);
  };

  const executeConfirmedAction = async () => {
    if (!confirmReq) return;
    setConfirmBusy(true);
    try {
      await confirmReq.onConfirm();
      setConfirmReq(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  if (booting) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F4F6F9]">
        <div className="w-8 h-8 border-2 border-[#10264A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /* AUTHENTICATION GATE (BOOTSTRAP OR ENTERPRISE SIGN-IN + 2FA)      */
  /* ---------------------------------------------------------------- */
  if (!token || !currentUser || !store) {
    return (
      <div className="min-h-[82vh] bg-[#F4F6F9] flex items-center justify-center p-4 sm:p-6">
        <div className="bg-white border border-[#E5E9F0] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#10264A] text-[#FFC928] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="font-display text-xl font-bold text-[#10264A]">
              Khayre Institute Admin Portal
            </h1>
            <p className="text-xs text-[#64748B]">
              {!configured
                ? lang === 'so'
                  ? 'Dejinta Koowaad: Abuur akoonka Maamulka Sare (Super Admin)'
                  : 'Initial Setup: Create your institutional Super Admin account'
                : totpStep
                ? lang === 'so'
                  ? 'Geli koodhka 6-da lambar ah ee Authenticator (2FA)'
                  : 'Enter your 6-digit Two-Factor Authenticator code'
                : lang === 'so'
                ? 'Ku gal Username ama Email iyo Password si aad u maamusho xarunta'
                : 'Sign in with your username/email and password'}
            </p>
          </div>

          {!configured ? (
            <form onSubmit={handleBootstrap} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#334155] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Eng. Axmed Khayre"
                  className="w-full px-3.5 py-2.5 border border-[#E5E9F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-[#334155] mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={authUsername}
                  onChange={(e) => setAuthUsername(e.target.value)}
                  placeholder="khayre_admin"
                  className="w-full px-3.5 py-2.5 border border-[#E5E9F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-[#334155] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="admin@khayreinstitute.so"
                  className="w-full px-3.5 py-2.5 border border-[#E5E9F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-[#334155] mb-1">Password (min 6 chars)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E5E9F0] rounded-lg"
                />
              </div>
              {authError && (
                <p className="text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 font-semibold text-white bg-[#20A66B] hover:bg-[#198C59] rounded-lg cursor-pointer"
              >
                {authBusy ? '...' : 'Create Super Admin & Enter Dashboard'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              {!totpStep ? (
                <>
                  <div>
                    <label className="block font-medium text-[#334155] mb-1">
                      {lang === 'so' ? 'Username ama Email' : 'Username or Email'}
                    </label>
                    <input
                      type="text"
                      required
                      value={authUsername}
                      onChange={(e) => setAuthUsername(e.target.value)}
                      placeholder="username or admin@khayreinstitute.so"
                      className="w-full px-3.5 py-2.5 border border-[#E5E9F0] rounded-lg focus:outline-none focus:border-[#10264A]"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#334155] mb-1">Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 border border-[#E5E9F0] rounded-lg focus:outline-none focus:border-[#10264A]"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <label className="block font-medium text-[#334155] mb-1">
                    6-Digit 2FA Code
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      autoFocus
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full pl-9 pr-3 py-2.5 border border-[#E5E9F0] rounded-lg font-mono tracking-widest"
                    />
                  </div>
                </div>
              )}

              {authError && (
                <p className="text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 font-semibold text-white bg-[#10264A] hover:bg-[#19396F] rounded-lg cursor-pointer"
              >
                {authBusy
                  ? '...'
                  : totpStep
                  ? 'Verify 2FA Code'
                  : lang === 'so'
                  ? 'Gal Nidaamka Maamulka'
                  : 'Sign In'}
              </button>
            </form>
          )}

          {onNavigatePublic && (
            <button
              type="button"
              onClick={() => onNavigatePublic('home')}
              className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#10264A] pt-2 border-t border-[#E5E9F0] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'so' ? 'Ku laabo Websaydhka Dadweynaha' : 'Return to Public Website'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /* ENTERPRISE SAAS SHELL: COLLAPSIBLE SIDEBAR + TOPBAR + 12 MODULES */
  /* ---------------------------------------------------------------- */
  const moduleProps = {
    store,
    token,
    lang,
    currentUser,
    onRefresh: () => refreshAdminStore(),
    onNavigateTab: (tab: AdminPermission) => {
      if (currentUser.permissions.includes(tab)) {
        setActiveTab(tab);
        setMobileNavOpen(false);
      }
    },
    onConfirm: (req: ConfirmRequest) => setConfirmReq(req),
    onNotify: notify,
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex text-[#1E293B]">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Collapsible Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#10264A] text-white flex flex-col justify-between transition-all duration-200 no-print shrink-0 ${
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-64'
        } ${mobileNavOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-[#20A66B] flex items-center justify-center font-display font-bold text-sm text-white shrink-0">
                K
              </span>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold leading-tight truncate">
                    Khayre Institute
                  </p>
                  <p className="text-[10px] text-[#FFC928] font-medium truncate">
                    Agri-Tech Admin
                  </p>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label="Toggle sidebar"
              className="hidden lg:inline-flex p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-white/80 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5" aria-label="Admin navigation">
            {navGroups.map((grp) => (
              <div key={grp.label} className="space-y-1">
                {!sidebarCollapsed && (
                  <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                    {grp.label}
                  </p>
                )}
                {grp.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      title={lang === 'so' ? item.labelSo : item.labelEn}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#20A66B] text-white shadow-xs'
                          : 'text-white/75 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {!sidebarCollapsed && (
                        <span className="truncate whitespace-nowrap">
                          {lang === 'so' ? item.labelSo : item.labelEn}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Footer Back Link */}
        {onNavigatePublic && (
          <div className="p-3 border-t border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => onNavigatePublic('home')}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <Globe className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && (
                <span className="whitespace-nowrap">
                  {lang === 'so' ? 'Eeg Websaydhka' : 'Public Website'}
                </span>
              )}
            </button>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E5E9F0] px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 flex-1 max-w-md relative">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg border border-[#E5E9F0] text-[#10264A] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder={
                  lang === 'so'
                    ? 'Ka raadi arday, koorso, ballan, ama tixraac...'
                    : 'Search students, courses, references...'
                }
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#F4F6F9] border border-[#E5E9F0] rounded-lg focus:outline-none focus:bg-white focus:border-[#10264A]"
              />
              {searchMatches.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#E5E9F0] rounded-xl shadow-lg p-1.5 z-50 space-y-0.5">
                  {searchMatches.map((m, idx) => (
                    <button
                      key={`${m.tab}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveTab(m.tab);
                        setGlobalSearch('');
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F4F6F9] text-xs cursor-pointer"
                    >
                      <p className="font-semibold text-[#10264A] truncate">{m.label}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{m.sub}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Controls: Notifications, Language, Profile */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-lg border border-[#E5E9F0] text-[#10264A] hover:bg-[#F4F6F9] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {totalAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFC928] text-[#10264A] font-mono text-[10px] font-bold flex items-center justify-center">
                    {totalAlerts}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E5E9F0] rounded-xl shadow-lg p-3 space-y-2 z-50">
                  <p className="text-xs font-bold text-[#10264A]">
                    {lang === 'so' ? 'Ogeysiisyada Tooska ah' : 'Live Notifications'}
                  </p>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[#64748B] py-2">
                      {lang === 'so' ? 'Hawlo sugaya ma jiraan.' : 'All clear — no pending alerts.'}
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(n.tab);
                          setNotifOpen(false);
                        }}
                        className="w-full text-left p-2.5 rounded-lg bg-[#F4F6F9] hover:bg-[#E9F7F0] flex items-center justify-between gap-2 text-xs cursor-pointer"
                      >
                        <span className="text-[#10264A] font-medium">{n.title}</span>
                        <span className="font-mono font-bold text-[#20A66B]">{n.count}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Language Selector */}
            {onChangeLang && (
              <div className="inline-flex items-center p-0.5 bg-[#F4F6F9] border border-[#E5E9F0] rounded-lg">
                <button
                  type="button"
                  onClick={() => onChangeLang('so')}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                    lang === 'so' ? 'bg-white text-[#10264A] shadow-2xs' : 'text-[#64748B]'
                  }`}
                >
                  SO
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('en')}
                  className={`px-2 py-1 text-[11px] font-semibold rounded-md cursor-pointer ${
                    lang === 'en' ? 'bg-white text-[#10264A] shadow-2xs' : 'text-[#64748B]'
                  }`}
                >
                  EN
                </button>
              </div>
            )}

            {/* Admin Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl border border-[#E5E9F0] hover:bg-[#F4F6F9] cursor-pointer"
              >
                <span className="w-7 h-7 rounded-lg bg-[#10264A] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                  {currentUser.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-[#10264A] leading-none">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] text-[#20A66B] font-medium mt-0.5">
                    {currentUser.role}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E5E9F0] rounded-xl shadow-lg p-2 space-y-1 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-[#E5E9F0]">
                    <p className="font-semibold text-[#10264A]">{currentUser.name}</p>
                    <p className="font-mono text-[11px] text-[#64748B]">@{currentUser.username}</p>
                  </div>
                  {currentUser.permissions.includes('settings') && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('settings');
                        setProfileOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F4F6F9] text-[#10264A] font-medium cursor-pointer"
                    >
                      {lang === 'so' ? 'Dejinta & Amniga (2FA)' : 'Security & 2FA Settings'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-50 text-red-600 font-semibold cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{lang === 'so' ? 'Ka Bax (Sign Out)' : 'Sign Out'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active Toast Notification */}
        {toast && (
          <div className="px-4 sm:px-6 pt-4 no-print">
            <div
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold flex items-center justify-between border ${
                toast.kind === 'err'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-[#E9F7F0] border-[#20A66B] text-[#16794D]'
              }`}
            >
              <span>{toast.msg}</span>
              <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Active Module Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1400px] w-full mx-auto">
          {activeTab === 'dashboard' && <DashboardModule {...moduleProps} />}
          {activeTab === 'students' && <StudentsModule {...moduleProps} />}
          {activeTab === 'courses' && <CoursesModule {...moduleProps} />}
          {activeTab === 'ebooks' && <EbooksModule {...moduleProps} />}
          {activeTab === 'finance' && <FinanceModule {...moduleProps} />}
          {activeTab === 'consultations' && <ConsultationsModule {...moduleProps} />}
          {activeTab === 'projects' && <ProjectsModule {...moduleProps} />}
          {activeTab === 'certificates' && <CertificatesModule {...moduleProps} />}
          {activeTab === 'cms' && <CmsModule {...moduleProps} />}
          {activeTab === 'messages' && <MessagesModule {...moduleProps} />}
          {activeTab === 'reports' && <ReportsModule {...moduleProps} />}
          {activeTab === 'settings' && <SettingsSecurityModule {...moduleProps} />}
        </main>
      </div>

      {/* Global Confirmation Dialog */}
      <ConfirmModal
        request={confirmReq}
        busy={confirmBusy}
        lang={lang}
        onClose={() => setConfirmReq(null)}
        onExecute={executeConfirmedAction}
      />
    </div>
  );
}

export default AdminPortal;
