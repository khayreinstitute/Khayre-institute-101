import React from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  FolderKanban,
  Globe,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AdminPermission,
  AdminRole,
  AdminStorePayload,
  Language,
  PaymentMethod,
  PublicAdminUser,
} from '../../types';

export const BRAND_NAVY = '#10264A';
export const BRAND_GREEN = '#20A66B';
export const BRAND_GOLD = '#FFC928';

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

export const VALID_ROLES: AdminRole[] = [
  'Super Admin',
  'Admin',
  'Course Manager',
  'Finance Manager',
  'Consultant Manager',
  'Content Manager',
  'Student Support',
];

export const VALID_PAYMENT_METHODS: PaymentMethod[] = [
  'EVC Plus',
  'Zaad',
  'Sahal',
  'E-Dahab',
  'Mastercard / Visa',
];

export interface AdminNavItem {
  id: AdminPermission;
  labelSo: string;
  labelEn: string;
  groupSo: string;
  groupEn: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    id: 'dashboard',
    labelSo: 'Guudmar (Dashboard)',
    labelEn: 'Dashboard',
    groupSo: 'Xarunta Dhexe',
    groupEn: 'Overview',
    icon: LayoutDashboard,
  },
  {
    id: 'students',
    labelSo: 'Maamulka Ardayda',
    labelEn: 'Student Management',
    groupSo: 'Waxbarashada',
    groupEn: 'Academics',
    icon: Users,
  },
  {
    id: 'courses',
    labelSo: 'Maamulka Koorsooyinka',
    labelEn: 'Course Management',
    groupSo: 'Waxbarashada',
    groupEn: 'Academics',
    icon: BookOpen,
  },
  {
    id: 'ebooks',
    labelSo: 'Buugaagta PDF',
    labelEn: 'E-Book Management',
    groupSo: 'Waxbarashada',
    groupEn: 'Academics',
    icon: FileText,
  },
  {
    id: 'certificates',
    labelSo: 'Shahaadooyinka',
    labelEn: 'Certificates',
    groupSo: 'Waxbarashada',
    groupEn: 'Academics',
    icon: Award,
  },
  {
    id: 'finance',
    labelSo: 'Maaliyadda & Lacagaha',
    labelEn: 'Finance & Payments',
    groupSo: 'Hawlgalka',
    groupEn: 'Operations',
    icon: CreditCard,
  },
  {
    id: 'consultations',
    labelSo: 'La-talinta & Ballamaha',
    labelEn: 'Consultations',
    groupSo: 'Hawlgalka',
    groupEn: 'Operations',
    icon: CalendarClock,
  },
  {
    id: 'projects',
    labelSo: 'Mashaariicda Beeraha',
    labelEn: 'Project Management',
    groupSo: 'Hawlgalka',
    groupEn: 'Operations',
    icon: FolderKanban,
  },
  {
    id: 'cms',
    labelSo: 'CMS Websaydhka',
    labelEn: 'Website CMS',
    groupSo: 'Nuxurka & Xiriirka',
    groupEn: 'Content & Comms',
    icon: Globe,
  },
  {
    id: 'messages',
    labelSo: 'Fariimaha & Ogeysiisyada',
    labelEn: 'Messages & Alerts',
    groupSo: 'Nuxurka & Xiriirka',
    groupEn: 'Content & Comms',
    icon: MessageSquare,
  },
  {
    id: 'reports',
    labelSo: 'Warbixinada & Falanqaynta',
    labelEn: 'Reports & Analytics',
    groupSo: 'Maamulka',
    groupEn: 'Governance',
    icon: BarChart3,
  },
  {
    id: 'settings',
    labelSo: 'Dejinta & Amniga',
    labelEn: 'Settings & Security',
    groupSo: 'Maamulka',
    groupEn: 'Governance',
    icon: Settings,
  },
];

export interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => Promise<void> | void;
}

export type SessionAdminUser = PublicAdminUser & { permissions: AdminPermission[] };

export interface AdminModuleProps {
  store: AdminStorePayload;
  token: string;
  lang: Language;
  currentUser: SessionAdminUser;
  onRefresh: () => Promise<void>;
  onNavigateTab: (tab: AdminPermission) => void;
  onConfirm: (req: ConfirmRequest) => void;
  onNotify: (msg: string, kind?: 'ok' | 'err') => void;
}

export function ConfirmModal({
  request,
  busy,
  lang,
  onClose,
  onExecute,
}: {
  request: ConfirmRequest | null;
  busy: boolean;
  lang: Language;
  onClose: () => void;
  onExecute: () => void;
}) {
  if (!request) return null;
  return (
    <div
      className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={request.title}
    >
      <div className="bg-white border border-[#E5E9F0] rounded-2xl max-w-md w-full p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                request.danger ? 'bg-red-50 text-red-600' : 'bg-[#FFF8DF] text-[#9A7000]'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#10264A]">{request.title}</h3>
              <p className="text-xs text-[#4A5568] mt-1 leading-relaxed">{request.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#F4F6F9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E5E9F0]">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#334155] bg-[#F4F6F9] hover:bg-[#E5E9F0] rounded-lg cursor-pointer"
          >
            {lang === 'so' ? 'Ka Noqo' : 'Cancel'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onExecute}
            className={`px-4 py-2 text-xs font-semibold text-white rounded-lg cursor-pointer disabled:opacity-60 ${
              request.danger
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-[#10264A] hover:bg-[#19396F]'
            }`}
          >
            {busy
              ? lang === 'so'
                ? 'Sug...'
                : 'Working...'
              : request.confirmLabel || (lang === 'so' ? 'Xaqiiji' : 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PaginationBar({
  page,
  totalItems,
  pageSize,
  lang,
  onPageChange,
}: {
  page: number;
  totalItems: number;
  pageSize: number;
  lang: Language;
  onPageChange: (nextPage: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  if (totalItems === 0) return null;
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E5E9F0] text-xs text-[#64748B]">
      <span className="tabular-nums">
        {lang === 'so'
          ? `Muujinaya ${start}–${end} / ${totalItems}`
          : `Showing ${start}–${end} of ${totalItems}`}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5E9F0] bg-white text-[#10264A] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>{lang === 'so' ? 'Hore' : 'Prev'}</span>
        </button>
        <span className="px-2.5 font-mono text-[#10264A] tabular-nums">
          {safePage} / {totalPages}
        </span>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5E9F0] bg-white text-[#10264A] disabled:opacity-40 cursor-pointer"
        >
          <span>{lang === 'so' ? 'Xiga' : 'Next'}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const s = status || 'Paid';
  if (s === 'Paid' || s === 'Published' || s === 'Active' || s === 'Resolved' || s === 'La Dhammeeyay') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#E9F7F0] text-[#16794D] whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3" />
        <span>{s}</span>
      </span>
    );
  }
  if (s === 'Pending' || s === 'Unread' || s === 'La Xaqiijiyay') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#FFF8DF] text-[#946800] whitespace-nowrap">
        <Clock className="w-3 h-3" />
        <span>{s}</span>
      </span>
    );
  }
  if (s === 'Failed' || s === 'Refunded' || s === 'Disabled' || s === 'La Baajiyay') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-red-50 text-red-700 whitespace-nowrap">
        <XCircle className="w-3 h-3" />
        <span>{s}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#F4F6F9] text-[#475569] whitespace-nowrap">
      <span>{s}</span>
    </span>
  );
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function uploadAdminAsset(
  file: File,
  token: string
): Promise<{ url: string; fileName: string }> {
  const buf = await file.arrayBuffer();
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': file.type || 'application/octet-stream',
      'x-filename': encodeURIComponent(file.name),
    },
    body: buf,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Upload failed');
  }
  return { url: data.url as string, fileName: data.fileName as string };
}

export function formatShortDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toISOString().slice(0, 10);
}
