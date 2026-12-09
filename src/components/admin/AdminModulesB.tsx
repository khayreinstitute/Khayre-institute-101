import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Database,
  Download,
  Edit3,
  FolderKanban,
  Globe,
  KeyRound,
  MessageSquare,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  AdminRole,
  CertificateVerifyResult,
  ContactMessage,
  Enrollment,
  PaymentMethod,
  Project,
  PublicAdminUser,
  SiteSettings,
} from '../../types';
import { AdminCharts } from './AdminCharts';
import {
  type AdminModuleProps,
  PaginationBar,
  ROLE_PERMISSIONS,
  StatusBadge,
  VALID_PAYMENT_METHODS,
  VALID_ROLES,
  exportToCsv,
  formatShortDate,
  uploadAdminAsset,
} from './adminConfig';

/* ------------------------------------------------------------------ */
/* 7. PROJECT MANAGEMENT MODULE                                       */
/* ------------------------------------------------------------------ */
export function ProjectsModule({
  store,
  token,
  lang,
  onRefresh,
  onConfirm,
  onNotify,
}: AdminModuleProps) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Project | null>(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Waraabka Casriga');
  const [location, setLocation] = useState('Garowe, Puntland');
  const [year, setYear] = useState('2025');
  const [impactMetric, setImpactMetric] = useState('+85% Wax-soo-saar');
  const [image, setImage] = useState('');
  const [summary, setSummary] = useState('');
  const [challenges, setChallenges] = useState('');
  const [solution, setSolution] = useState('');
  const [resultsText, setResultsText] = useState('');

  const openEditor = (p?: Project) => {
    if (p) {
      setEditing(p);
      setCreating(false);
      setTitle(p.title);
      setCategory(p.category);
      setLocation(p.location);
      setYear(p.year);
      setImpactMetric(p.impactMetric);
      setImage(p.image);
      setSummary(p.summary);
      setChallenges(p.challenges);
      setSolution(p.solution);
      setResultsText(p.results.join('\n'));
    } else {
      setEditing(null);
      setCreating(true);
      setTitle('');
      setCategory('Waraabka Casriga');
      setLocation('Garowe, Puntland');
      setYear(String(new Date().getFullYear()));
      setImpactMetric('+80% Wax-soo-saar');
      setImage('/src/assets/images/project_drip_irrigation_1796791165578.jpg');
      setSummary('');
      setChallenges('');
      setSolution('');
      setResultsText('Kaydinta biyaha ilaa 60%\nKordhinta dakhliga beeralayda');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        title,
        category,
        location,
        year,
        impactMetric,
        image,
        summary,
        challenges,
        solution,
        results: resultsText.split('\n').map((s) => s.trim()).filter(Boolean),
      };
      const res = await fetch(editing ? `/api/projects/${editing.id}` : '/api/projects', {
        method: editing ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        onNotify(editing ? 'Project updated.' : 'Project published.');
        setEditing(null);
        setCreating(false);
        await onRefresh();
      } else {
        const d = await res.json();
        onNotify(d.error || 'Error saving project', 'err');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = (p: Project) => {
    onConfirm({
      title: lang === 'so' ? 'Tirtir Mashruuca?' : 'Delete Project?',
      message: `${p.title} (${p.location})`,
      danger: true,
      confirmLabel: lang === 'so' ? 'Haa, Tirtir' : 'Delete',
      onConfirm: async () => {
        const res = await fetch(`/api/projects/${p.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          onNotify('Project deleted.');
          await onRefresh();
        }
      },
    });
  };

  const filtered = store.projects.filter((p) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });
  const paged = filtered.slice((page - 1) * 6, page * 6);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#10264A]">
            {lang === 'so' ? 'Maamulka Mashaariicda Beeraha' : 'Project Management'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'so'
              ? 'Mashaariicda waraabka, greenhouses, iyo natiijooyinka laga gaaray gobollada'
              : 'Manage agricultural field projects, locations, challenges, solutions, and outcomes'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'so' ? 'Mashruuc Cusub' : 'Add Project'}</span>
        </button>
      </div>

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
            placeholder={lang === 'so' ? 'Raadi mashruuc ama gobol...' : 'Search projects or location...'}
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E5E9F0] rounded-lg"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paged.map((p) => (
          <div key={p.id} className="bg-white border border-[#E5E9F0] rounded-2xl p-5 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                <span>{p.category}</span>
                <span className="font-mono font-semibold text-[#10264A]">{p.year}</span>
              </div>
              <h3 className="font-display text-base font-bold text-[#10264A]">{p.title}</h3>
              <p className="text-xs font-medium text-[#20A66B]">
                {p.location} · {p.impactMetric}
              </p>
              <p className="text-xs text-[#64748B] line-clamp-2">{p.summary}</p>
            </div>
            <div className="flex items-center justify-end gap-1.5 pt-3 border-t border-[#E5E9F0]">
              <button type="button" onClick={() => openEditor(p)} className="p-1.5 rounded-lg border border-[#E5E9F0] text-[#10264A] cursor-pointer">
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => handleDelete(p)} className="p-1.5 rounded-lg border border-red-200 text-red-600 cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <PaginationBar page={page} totalItems={filtered.length} pageSize={6} lang={lang} onPageChange={setPage} />

      {(creating || editing) && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E5E9F0] rounded-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9F0]">
              <h2 className="font-display text-lg font-bold text-[#10264A]">
                {editing ? editing.title : lang === 'so' ? 'Mashruuc Cusub' : 'New Agricultural Project'}
              </h2>
              <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="p-1.5 rounded-lg hover:bg-[#F4F6F9] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" required placeholder="Project Title" value={title} onChange={(e) => setTitle(e.target.value)} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
                <input type="text" required placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
                <input type="text" required placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" required placeholder="Year" value={year} onChange={(e) => setYear(e.target.value)} className="px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
                  <input type="text" placeholder="Impact Metric" value={impactMetric} onChange={(e) => setImpactMetric(e.target.value)} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
                </div>
              </div>
              <div className="flex gap-1.5">
                <input type="text" placeholder="Cover Image URL" value={image} onChange={(e) => setImage(e.target.value)} className="flex-1 px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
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
                      onNotify('Image uploaded.');
                    }}
                  />
                </label>
              </div>
              <textarea rows={2} placeholder="Summary" value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea rows={2} placeholder="Challenges" value={challenges} onChange={(e) => setChallenges(e.target.value)} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
                <textarea rows={2} placeholder="Solution" value={solution} onChange={(e) => setSolution(e.target.value)} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              </div>
              <textarea rows={3} placeholder="Outcomes / Results (1 per line)" value={resultsText} onChange={(e) => setResultsText(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E9F0]">
                <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="px-4 py-2 font-semibold text-[#475569] bg-[#F4F6F9] rounded-lg cursor-pointer">Cancel</button>
                <button type="submit" disabled={busy} className="px-4 py-2 font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer">{busy ? '...' : 'Save Project'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 8. CERTIFICATE MANAGEMENT MODULE                                   */
/* ------------------------------------------------------------------ */
export function CertificatesModule({
  store,
  token,
  lang,
  onRefresh,
  onConfirm,
  onNotify,
}: AdminModuleProps) {
  const [search, setSearch] = useState('');
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyRes, setVerifyRes] = useState<CertificateVerifyResult | null>(null);
  const [previewCert, setPreviewCert] = useState<Enrollment | null>(null);

  const issueCertificate = async (enr: Enrollment, action: 'issue_certificate' | 'complete_all') => {
    const res = await fetch(`/api/admin/enrollments/${enr.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error || 'Could not issue certificate.', 'err');
    } else {
      onNotify(`Certificate issued: ${data.certificateId}`);
      await onRefresh();
    }
  };

  const revokeCertificate = (enr: Enrollment) => {
    onConfirm({
      title: lang === 'so' ? 'Ka Noqo Shahaadada?' : 'Revoke Certificate?',
      message: `${enr.certificateId} — ${enr.studentName} (${enr.courseTitle})`,
      danger: true,
      confirmLabel: lang === 'so' ? 'Ka Noqo' : 'Revoke',
      onConfirm: async () => {
        const res = await fetch(`/api/admin/enrollments/${enr.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action: 'revoke_certificate' }),
        });
        if (res.ok) {
          onNotify('Certificate revoked.');
          await onRefresh();
        }
      },
    });
  };

  const runPublicVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = verifyInput.trim();
    if (!q) return;
    const res = await fetch(`/api/certificates/verify/${encodeURIComponent(q)}`);
    setVerifyRes((await res.json()) as CertificateVerifyResult);
  };

  const filtered = store.enrollments.filter((e) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      e.studentName.toLowerCase().includes(q) ||
      e.courseTitle.toLowerCase().includes(q) ||
      (e.certificateId || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#10264A]">
            {lang === 'so' ? 'Maamulka Shahaadooyinka' : 'Certificate Management'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'so'
              ? 'Soo saaridda shahaadooyinka (waxay u baahan tahay lacag-bixin la xaqiijiyay), daabacaadda PDF, iyo hubinta'
              : 'Generate unique certificate IDs (payment-verified only), print PDFs, and test public verification'}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            exportToCsv(
              'khayre-certificates.csv',
              ['Certificate ID', 'Student', 'Email', 'Course', 'Issued At', 'Payment Status'],
              filtered
                .filter((e) => e.certificateId)
                .map((e) => [
                  e.certificateId || '',
                  e.studentName,
                  e.studentEmail,
                  e.courseTitle,
                  formatShortDate(e.certificateIssuedAt),
                  e.paymentStatus || 'Paid',
                ])
            )
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#10264A] bg-white border border-[#E5E9F0] rounded-lg cursor-pointer self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>CSV</span>
        </button>
      </div>

      {/* Public Verifier + Filter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 bg-white border border-[#E5E9F0] rounded-2xl p-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'so' ? 'Raadi arday ama Certificate ID...' : 'Search student or Certificate ID...'}
              className="w-full pl-9 pr-3 py-2 text-xs border border-[#E5E9F0] rounded-lg"
            />
          </div>
        </div>

        <form onSubmit={runPublicVerify} className="lg:col-span-6 bg-white border border-[#E5E9F0] rounded-2xl p-4 flex items-center gap-2">
          <input
            type="text"
            value={verifyInput}
            onChange={(e) => setVerifyInput(e.target.value)}
            placeholder="CERT-KHY-2026-..."
            className="flex-1 px-3 py-2 text-xs font-mono border border-[#E5E9F0] rounded-lg"
          />
          <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#10264A] rounded-lg cursor-pointer whitespace-nowrap">
            {lang === 'so' ? 'Hubi Shahaado' : 'Verify ID'}
          </button>
        </form>
      </div>

      {verifyRes && (
        <div
          className={`rounded-xl px-4 py-3 text-xs border flex items-center justify-between ${
            verifyRes.valid ? 'bg-[#E9F7F0] border-[#20A66B] text-[#16794D]' : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {verifyRes.valid ? (
            <span>
              <strong>{verifyRes.certificateId}</strong> · {verifyRes.studentName} — {verifyRes.courseTitle} ({formatShortDate(verifyRes.issuedAt)})
            </span>
          ) : (
            <span>Invalid or unverified certificate ID: {verifyRes.certificateId}</span>
          )}
          <button type="button" onClick={() => setVerifyRes(null)} className="underline cursor-pointer">
            Close
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E5E9F0] text-[#64748B]">
              <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Ardayga' : 'Student'}</th>
              <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Koorsada' : 'Course'}</th>
              <th className="py-2 pr-3 font-semibold">{lang === 'so' ? 'Lacagta' : 'Payment'}</th>
              <th className="py-2 pr-3 font-semibold">Certificate ID</th>
              <th className="py-2 text-right font-semibold">{lang === 'so' ? 'Maaree' : 'Manage'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E9F0]">
            {filtered.map((enr) => {
              const isPaid = (enr.paymentStatus || 'Paid') === 'Paid';
              return (
                <tr key={enr.id}>
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-[#10264A]">{enr.studentName}</p>
                    <p className="text-[11px] font-mono text-[#64748B]">{enr.studentEmail}</p>
                  </td>
                  <td className="py-3 pr-3 text-[#334155]">{enr.courseTitle}</td>
                  <td className="py-3 pr-3"><StatusBadge status={enr.paymentStatus || 'Paid'} /></td>
                  <td className="py-3 pr-3 font-mono font-semibold text-[#10264A]">
                    {enr.certificateId || '—'}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {enr.certificateId ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setPreviewCert(enr)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-[#EEF2F7] text-[#10264A] rounded-md cursor-pointer"
                          >
                            <Printer className="w-3 h-3" />
                            <span>PDF</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => revokeCertificate(enr)}
                            className="px-2.5 py-1 text-[11px] font-semibold bg-red-50 text-red-700 rounded-md cursor-pointer"
                          >
                            Revoke
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            disabled={!isPaid}
                            onClick={() => issueCertificate(enr, 'issue_certificate')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-[#20A66B] text-white rounded-md cursor-pointer disabled:opacity-40"
                          >
                            <Award className="w-3 h-3" />
                            <span>{lang === 'so' ? 'Bixi Shahaado' : 'Issue Cert'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={!isPaid}
                            onClick={() => issueCertificate(enr, 'complete_all')}
                            className="px-2.5 py-1 text-[11px] font-semibold bg-[#F4F6F9] text-[#10264A] rounded-md cursor-pointer disabled:opacity-40"
                          >
                            Complete & Issue
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Printable Certificate Preview Modal */}
      {previewCert && previewCert.certificateId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-5">
            <div className="flex items-center justify-between no-print">
              <h3 className="font-display text-sm font-bold text-[#10264A]">
                {lang === 'so' ? 'Shahaadada Rasmiga ah (PDF)' : 'Official Certificate Preview'}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#10264A] rounded-lg cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{lang === 'so' ? 'Daabac / Soo Deji PDF' : 'Print / Save PDF'}</span>
                </button>
                <button type="button" onClick={() => setPreviewCert(null)} className="p-1.5 rounded-lg hover:bg-[#F4F6F9] cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="border-4 border-[#10264A] rounded-xl p-8 bg-white text-center space-y-5">
              <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#FFF8DF] text-[#946800] text-xs font-bold uppercase tracking-wider">
                Khayre Institute of Agri-Technology
              </div>
              <h2 className="font-display text-3xl font-bold text-[#10264A]">
                Certificate of Completion
              </h2>
              <p className="text-sm text-[#475569]">This certifies that</p>
              <p className="font-display text-2xl font-bold text-[#20A66B]">
                {previewCert.studentName}
              </p>
              <p className="text-sm text-[#475569]">
                has successfully completed the agricultural technology program
              </p>
              <p className="font-display text-lg font-bold text-[#10264A]">
                {previewCert.courseTitle}
              </p>
              <div className="pt-6 border-t border-[#E5E9F0] flex items-center justify-between text-xs text-[#64748B]">
                <span className="font-mono">ID: {previewCert.certificateId}</span>
                <span>Issued: {formatShortDate(previewCert.certificateIssuedAt)}</span>
                <span>Garowe, Puntland</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 9. WEBSITE CMS MODULE                                              */
/* ------------------------------------------------------------------ */
export function CmsModule({ store, token, lang, onRefresh, onNotify }: AdminModuleProps) {
  const [form, setForm] = useState<SiteSettings>(() => ({ ...store.siteSettings }));
  const [busy, setBusy] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        onNotify(lang === 'so' ? 'Websaydhka si toos ah ayaa loo cusboonaysiiyay!' : 'Website CMS saved & published live!');
        await onRefresh();
      } else {
        const d = await res.json();
        onNotify(d.error || 'CMS update failed', 'err');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#10264A]">
            {lang === 'so' ? 'Maamulka Nuxurka Websaydhka (CMS)' : 'Website CMS & Translations'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'so'
              ? 'Isbeddel kasta oo aad halkan ku samayso wuxuu toos uga muuqanayaa websaydhka dadweynaha'
              : 'Changes saved here dynamically update the public website, navigation, stats, and SEO'}
          </p>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#20A66B] hover:bg-[#198C59] rounded-lg cursor-pointer self-start sm:self-auto"
        >
          <Globe className="w-4 h-4" />
          <span>{busy ? '...' : lang === 'so' ? 'Kaydi oo Daabac Websaydhka' : 'Publish CMS Changes'}</span>
        </button>
      </div>

      {/* Hero Section */}
      <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-4 text-xs">
        <h2 className="font-display text-sm font-bold text-[#10264A]">Hero Banner & Headlines</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={form.heroBannerImage}
            onChange={(e) => setForm((p) => ({ ...p, heroBannerImage: e.target.value }))}
            placeholder="Hero Banner Image URL"
            className="flex-1 px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono"
          />
          <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F4F6F9] border border-[#E5E9F0] rounded-lg cursor-pointer font-semibold text-[#10264A]">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const res = await uploadAdminAsset(f, token);
                setForm((p) => ({ ...p, heroBannerImage: res.url }));
                onNotify('Banner uploaded.');
              }}
            />
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium text-[#475569] mb-1">Hero Headline (Soomaali)</label>
            <input type="text" value={form.heroHeadlineSo} onChange={(e) => setForm((p) => ({ ...p, heroHeadlineSo: e.target.value }))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          </div>
          <div>
            <label className="block font-medium text-[#475569] mb-1">Hero Headline (English)</label>
            <input type="text" value={form.heroHeadlineEn} onChange={(e) => setForm((p) => ({ ...p, heroHeadlineEn: e.target.value }))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          </div>
          <div>
            <label className="block font-medium text-[#475569] mb-1">Hero Subtitle (Soomaali)</label>
            <textarea rows={2} value={form.heroSubtitleSo} onChange={(e) => setForm((p) => ({ ...p, heroSubtitleSo: e.target.value }))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          </div>
          <div>
            <label className="block font-medium text-[#475569] mb-1">Hero Subtitle (English)</label>
            <textarea rows={2} value={form.heroSubtitleEn} onChange={(e) => setForm((p) => ({ ...p, heroSubtitleEn: e.target.value }))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          </div>
        </div>
      </div>

      {/* Homepage Stats & Navigation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
        <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#10264A]">Homepage Impact Metrics</h2>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-medium text-[#475569] mb-1">Learners</label>
              <input type="text" value={form.statsLearnersValue || ''} onChange={(e) => setForm((p) => ({ ...p, statsLearnersValue: e.target.value }))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
            </div>
            <div>
              <label className="block font-medium text-[#475569] mb-1">Projects</label>
              <input type="text" value={form.statsProjectsValue || ''} onChange={(e) => setForm((p) => ({ ...p, statsProjectsValue: e.target.value }))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
            </div>
            <div>
              <label className="block font-medium text-[#475569] mb-1">Experts</label>
              <input type="text" value={form.statsExpertsValue || ''} onChange={(e) => setForm((p) => ({ ...p, statsExpertsValue: e.target.value }))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
            </div>
          </div>

          <h2 className="font-display text-sm font-bold text-[#10264A] pt-2">Navigation Visibility</h2>
          <div className="flex flex-wrap gap-5">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.navShowProjects !== false} onChange={(e) => setForm((p) => ({ ...p, navShowProjects: e.target.checked }))} />
              <span>Show Projects in Navbar</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.navShowAbout !== false} onChange={(e) => setForm((p) => ({ ...p, navShowAbout: e.target.checked }))} />
              <span>Show About Us in Navbar</span>
            </label>
          </div>
        </div>

        <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#10264A]">Contact Details & SEO</h2>
          <div className="grid grid-cols-2 gap-3">
            <input type="text" placeholder="Location" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
            <input type="text" placeholder="Phone" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono" />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
            <input type="text" placeholder="Working Hours" value={form.workingHours} onChange={(e) => setForm((p) => ({ ...p, workingHours: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          </div>
          <input type="text" placeholder="SEO Title" value={form.seoTitle || ''} onChange={(e) => setForm((p) => ({ ...p, seoTitle: e.target.value }))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          <input type="text" placeholder="SEO Meta Description" value={form.seoDescription || ''} onChange={(e) => setForm((p) => ({ ...p, seoDescription: e.target.value }))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
        </div>
      </div>

      {/* About Us, Mission, Vision, Footer */}
      <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-4 text-xs">
        <h2 className="font-display text-sm font-bold text-[#10264A]">About Us, Mission, Vision & Footer</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <textarea rows={3} placeholder="About Us (Soomaali)" value={form.aboutBodySo || ''} onChange={(e) => setForm((p) => ({ ...p, aboutBodySo: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          <textarea rows={3} placeholder="About Us (English)" value={form.aboutBodyEn || ''} onChange={(e) => setForm((p) => ({ ...p, aboutBodyEn: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          <textarea rows={2} placeholder="Mission (Soomaali)" value={form.missionSo || ''} onChange={(e) => setForm((p) => ({ ...p, missionSo: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          <textarea rows={2} placeholder="Mission (English)" value={form.missionEn || ''} onChange={(e) => setForm((p) => ({ ...p, missionEn: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          <textarea rows={2} placeholder="Vision (Soomaali)" value={form.visionSo || ''} onChange={(e) => setForm((p) => ({ ...p, visionSo: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          <textarea rows={2} placeholder="Vision (English)" value={form.visionEn || ''} onChange={(e) => setForm((p) => ({ ...p, visionEn: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          <textarea rows={2} placeholder="Footer Description (Soomaali)" value={form.footerDescriptionSo || ''} onChange={(e) => setForm((p) => ({ ...p, footerDescriptionSo: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
          <textarea rows={2} placeholder="Footer Description (English)" value={form.footerDescriptionEn || ''} onChange={(e) => setForm((p) => ({ ...p, footerDescriptionEn: e.target.value }))} className="px-3 py-2 border border-[#E5E9F0] rounded-lg" />
        </div>
        <input type="text" placeholder="Copyright Text" value={form.copyrightText || ''} onChange={(e) => setForm((p) => ({ ...p, copyrightText: e.target.value }))} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* 10. MESSAGES & NOTIFICATIONS MODULE                                */
/* ------------------------------------------------------------------ */
export function MessagesModule({
  store,
  token,
  lang,
  onRefresh,
  onNavigateTab,
  onConfirm,
  onNotify,
}: AdminModuleProps) {
  const [filter, setFilter] = useState<'ALL' | 'Unread' | 'Read' | 'Resolved'>('ALL');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const pendingPayments = (store.transactions || []).filter((t) => t.status === 'Pending');
  const upcomingBookings = store.bookings.filter((b) => b.status === 'La Xaqiijiyay');
  const unreadMessages = store.contactMessages.filter((m) => (m.status || 'Unread') === 'Unread');

  const updateMessage = async (msg: ContactMessage, status: ContactMessage['status'], replyNote?: string) => {
    const res = await fetch(`/api/messages/${msg.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, replyNote }),
    });
    if (res.ok) {
      onNotify('Inquiry updated.');
      await onRefresh();
    }
  };

  const deleteMessage = (msg: ContactMessage) => {
    onConfirm({
      title: lang === 'so' ? 'Tirtir Fariinta?' : 'Delete Message?',
      message: `${msg.name} (${msg.email})`,
      danger: true,
      confirmLabel: lang === 'so' ? 'Tirtir' : 'Delete',
      onConfirm: async () => {
        const res = await fetch(`/api/messages/${msg.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          onNotify('Message deleted.');
          await onRefresh();
        }
      },
    });
  };

  const filtered = store.contactMessages.filter(
    (m) => filter === 'ALL' || (m.status || 'Unread') === filter
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#10264A]">
          {lang === 'so' ? 'Fariimaha & Ogeysiisyada Nidaamka' : 'Messages & System Alerts'}
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B]">
          {lang === 'so'
            ? 'Su’aalaha macaamiisha, fariimaha ardayda, iyo ogeysiisyada ballamaha iyo lacagaha'
            : 'Student inquiries, customer messages, booking alerts, and payment notifications'}
        </p>
      </div>

      {/* Live Alerts Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <button
          type="button"
          onClick={() => onNavigateTab('finance')}
          className="text-left bg-white border border-[#E5E9F0] hover:border-[#FFC928] rounded-2xl p-4 cursor-pointer"
        >
          <p className="text-[#64748B]">{lang === 'so' ? 'Lacagaha Sugaya' : 'Pending Payment Alerts'}</p>
          <p className="font-display text-xl font-bold text-[#9A7000] mt-1 tabular-nums">{pendingPayments.length}</p>
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('consultations')}
          className="text-left bg-white border border-[#E5E9F0] hover:border-[#20A66B] rounded-2xl p-4 cursor-pointer"
        >
          <p className="text-[#64748B]">{lang === 'so' ? 'Ballamaha Firfircoon' : 'Active Booking Alerts'}</p>
          <p className="font-display text-xl font-bold text-[#20A66B] mt-1 tabular-nums">{upcomingBookings.length}</p>
        </button>
        <div className="bg-white border border-[#E5E9F0] rounded-2xl p-4">
          <p className="text-[#64748B]">{lang === 'so' ? 'Fariimo Cusub' : 'Unread Inquiries'}</p>
          <p className="font-display text-xl font-bold text-[#10264A] mt-1 tabular-nums">{unreadMessages.length}</p>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(['ALL', 'Unread', 'Read', 'Resolved'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
              filter === st
                ? 'bg-[#10264A] border-[#10264A] text-white'
                : 'bg-white border-[#E5E9F0] text-[#475569]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E5E9F0] rounded-2xl p-10 text-center text-xs text-[#64748B]">
            <MessageSquare className="w-6 h-6 mx-auto mb-2 opacity-40" />
            <p>{lang === 'so' ? 'Wax fariin ah ma jiraan.' : 'No inquiries in this view.'}</p>
          </div>
        ) : (
          filtered.map((m) => (
            <div key={m.id} className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-3 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm text-[#10264A]">{m.name}</p>
                  <p className="font-mono text-[11px] text-[#64748B]">
                    {m.email} · {m.inquiryType || 'General'} · {formatShortDate(m.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={m.status || 'Unread'} />
                  <select
                    value={m.status || 'Unread'}
                    onChange={(e) => updateMessage(m, e.target.value as ContactMessage['status'], noteDrafts[m.id] ?? m.replyNote)}
                    className="px-2 py-1 border border-[#E5E9F0] rounded-md bg-white"
                  >
                    <option value="Unread">Unread</option>
                    <option value="Read">Read</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteMessage(m)}
                    className="p-1.5 rounded-lg border border-red-200 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-[#1E293B] bg-[#F4F6F9] rounded-xl p-3">{m.message}</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={noteDrafts[m.id] ?? m.replyNote ?? ''}
                  onChange={(e) => setNoteDrafts((p) => ({ ...p, [m.id]: e.target.value }))}
                  placeholder={lang === 'so' ? 'Qor jawaab ama xusuusin maamul...' : 'Add internal response note...'}
                  className="flex-1 px-3 py-1.5 border border-[#E5E9F0] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => updateMessage(m, 'Resolved', noteDrafts[m.id] ?? m.replyNote)}
                  className="px-3.5 py-1.5 font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer"
                >
                  {lang === 'so' ? 'Kaydi & Xalli' : 'Save & Resolve'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 11. REPORTS & ANALYTICS MODULE                                     */
/* ------------------------------------------------------------------ */
export function ReportsModule({ store, lang }: AdminModuleProps) {
  const transactions = store.transactions || [];
  const paidTxs = transactions.filter((t) => t.status === 'Paid');

  const courseSalesSummary = useMemo(() => {
    return store.courses.map((c) => {
      const enrs = store.enrollments.filter((e) => e.courseId === c.id);
      const rev = enrs
        .filter((e) => (e.paymentStatus || 'Paid') === 'Paid')
        .reduce((s, e) => s + e.amountPaid, 0);
      const certs = enrs.filter((e) => Boolean(e.certificateId)).length;
      return { id: c.id, title: c.title, enrollments: enrs.length, revenue: rev, certs };
    });
  }, [store.courses, store.enrollments]);

  const ebookSalesSummary = useMemo(() => {
    return store.pdfResources.map((p) => {
      const ords = store.pdfPurchases.filter((o) => o.resourceId === p.id);
      const rev = ords
        .filter((o) => (o.paymentStatus || 'Paid') === 'Paid')
        .reduce((s, o) => s + o.amountPaid, 0);
      return { id: p.id, title: p.title, orders: ords.length, revenue: rev };
    });
  }, [store.pdfResources, store.pdfPurchases]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#10264A]">
            {lang === 'so' ? 'Warbixinada & Falanqaynta' : 'Reports & Analytics'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'so'
              ? 'Warbixinta dakhliga, iibka koorsooyinka, buugaagta PDF, iyo la-talinta — CSV / PDF'
              : 'Real institutional analytics across courses, e-books, consultations, and students'}
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#10264A] rounded-lg cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{lang === 'so' ? 'Daabac Warbixinta (PDF)' : 'Print Report (PDF)'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              exportToCsv(
                'khayre-executive-report.csv',
                ['Course', 'Enrollments', 'Verified Revenue ($)', 'Certificates Issued'],
                courseSalesSummary.map((r) => [r.title, r.enrollments, r.revenue, r.certs])
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#10264A] bg-white border border-[#E5E9F0] rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <AdminCharts store={store} lang={lang} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#10264A]">
            {lang === 'so' ? 'Iibka Koorsooyinka' : 'Course Sales Report'}
          </h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E9F0] text-[#64748B]">
                <th className="py-2 pr-2 font-semibold">Course</th>
                <th className="py-2 pr-2 font-semibold">Enrolled</th>
                <th className="py-2 pr-2 font-semibold">Certs</th>
                <th className="py-2 text-right font-semibold">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9F0]">
              {courseSalesSummary.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-2 font-medium text-[#10264A]">{r.title}</td>
                  <td className="py-2.5 pr-2 font-mono tabular-nums">{r.enrollments}</td>
                  <td className="py-2.5 pr-2 font-mono tabular-nums">{r.certs}</td>
                  <td className="py-2.5 text-right font-mono font-bold text-[#20A66B] tabular-nums">${r.revenue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-[#10264A]">
            {lang === 'so' ? 'Iibka Buugaagta PDF & La-talinta' : 'E-Books & Consultation Summary'}
          </h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E9F0] text-[#64748B]">
                <th className="py-2 pr-2 font-semibold">E-Book Title</th>
                <th className="py-2 pr-2 font-semibold">Orders</th>
                <th className="py-2 text-right font-semibold">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9F0]">
              {ebookSalesSummary.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-2 font-medium text-[#10264A]">{r.title}</td>
                  <td className="py-2.5 pr-2 font-mono tabular-nums">{r.orders}</td>
                  <td className="py-2.5 text-right font-mono font-bold text-[#20A66B] tabular-nums">${r.revenue}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="pt-3 border-t border-[#E5E9F0] flex items-center justify-between text-xs text-[#475569]">
            <span>Total Paid Transactions ({paidTxs.length})</span>
            <span className="font-mono font-bold text-[#10264A] tabular-nums">
              ${paidTxs.reduce((s, t) => s + t.amount, 0).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 12. SETTINGS & SECURITY MODULE                                     */
/* ------------------------------------------------------------------ */
export function SettingsSecurityModule({
  store,
  token,
  lang,
  currentUser,
  onRefresh,
  onConfirm,
  onNotify,
}: AdminModuleProps) {
  const [subTab, setSubTab] = useState<'users' | 'security' | 'audit' | 'system'>('users');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditPage, setAuditPage] = useState(1);

  // Add user modal
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [uName, setUName] = useState('');
  const [uUsername, setUUsername] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uRole, setURole] = useState<AdminRole>('Course Manager');
  const [uPass, setUPass] = useState('');

  // Own credentials
  const [curPass, setCurPass] = useState('');
  const [newUsername, setNewUsername] = useState(currentUser.username);
  const [newPass, setNewPass] = useState('');

  // 2FA setup state
  const [totpSecret, setTotpSecret] = useState<string | null>(null);
  const [totpUri, setTotpUri] = useState<string | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [disable2faPass, setDisable2faPass] = useState('');

  // Payment methods toggle
  const [gateways, setGateways] = useState<PaymentMethod[]>(
    store.siteSettings.enabledPaymentMethods || VALID_PAYMENT_METHODS
  );

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: uName,
        username: uUsername,
        email: uEmail,
        role: uRole,
        password: uPass,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      onNotify(d.error || 'Could not create user', 'err');
    } else {
      onNotify(`User ${d.username} (${d.role}) created.`);
      setAddUserOpen(false);
      setUName('');
      setUUsername('');
      setUEmail('');
      setUPass('');
      await onRefresh();
    }
  };

  const handleUpdateUser = async (u: PublicAdminUser, patch: { role?: AdminRole; active?: boolean }) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(patch),
    });
    const d = await res.json();
    if (!res.ok) {
      onNotify(d.error || 'Update failed', 'err');
    } else {
      onNotify(`Updated ${u.username}.`);
      await onRefresh();
    }
  };

  const handleDeleteUser = (u: PublicAdminUser) => {
    onConfirm({
      title: lang === 'so' ? 'Tirtir Akoonka Maamulka?' : 'Delete Admin User?',
      message: `${u.name} (@${u.username} · ${u.role})`,
      danger: true,
      confirmLabel: lang === 'so' ? 'Tirtir' : 'Delete',
      onConfirm: async () => {
        const res = await fetch(`/api/admin/users/${u.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        const d = await res.json();
        if (!res.ok) {
          onNotify(d.error || 'Delete failed', 'err');
        } else {
          onNotify('Admin user deleted.');
          await onRefresh();
        }
      },
    });
  };

  const handleUpdateOwnCreds = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/credentials', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        currentPassword: curPass,
        newUsername,
        newPassword: newPass || undefined,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      onNotify(d.error || 'Credential update failed', 'err');
    } else {
      onNotify('Password & username updated.');
      setCurPass('');
      setNewPass('');
      await onRefresh();
    }
  };

  const handleSetup2fa = async () => {
    const res = await fetch('/api/admin/2fa/setup', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    const d = await res.json();
    if (res.ok) {
      setTotpSecret(d.secret);
      setTotpUri(d.otpauthUri);
    } else {
      onNotify(d.error || 'Could not initialize 2FA', 'err');
    }
  };

  const handleVerify2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/2fa/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ code: totpCode }),
    });
    const d = await res.json();
    if (res.ok) {
      onNotify('Two-Factor Authentication enabled!');
      setTotpSecret(null);
      setTotpUri(null);
      setTotpCode('');
      await onRefresh();
    } else {
      onNotify(d.error || 'Invalid 6-digit code', 'err');
    }
  };

  const handleDisable2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/2fa/disable', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ password: disable2faPass }),
    });
    const d = await res.json();
    if (res.ok) {
      onNotify('2FA disabled.');
      setDisable2faPass('');
      await onRefresh();
    } else {
      onNotify(d.error || 'Wrong password', 'err');
    }
  };

  const saveGateways = async () => {
    if (gateways.length === 0) {
      onNotify('Select at least one payment method.', 'err');
      return;
    }
    const res = await fetch('/api/admin/payment-settings', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ enabledPaymentMethods: gateways }),
    });
    if (res.ok) {
      onNotify('Payment gateway settings updated.');
      await onRefresh();
    }
  };

  const downloadBackup = async () => {
    const res = await fetch('/api/admin/backup', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const json = await res.json();
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `khayre-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('System backup downloaded.');
  };

  const handleRestoreFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const data = parsed.data || parsed;
      onConfirm({
        title: lang === 'so' ? 'Soo Celi Backup-ka?' : 'Restore System Backup?',
        message: 'Restoring will replace current courses, projects, bookings, and transactions while preserving admin accounts.',
        danger: true,
        confirmLabel: 'Restore Now',
        onConfirm: async () => {
          const res = await fetch('/api/admin/backup/restore', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ data }),
          });
          if (res.ok) {
            onNotify('Backup restored cleanly.');
            await onRefresh();
          } else {
            const d = await res.json();
            onNotify(d.error || 'Restore failed', 'err');
          }
        },
      });
    } catch {
      onNotify('Invalid JSON backup file.', 'err');
    }
  };

  const filteredLogs = (store.auditLogs || []).filter((l) => {
    const q = auditSearch.trim().toLowerCase();
    return (
      !q ||
      l.actorUsername.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      l.details.toLowerCase().includes(q)
    );
  });
  const pagedLogs = filteredLogs.slice((auditPage - 1) * 10, auditPage * 10);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#10264A]">
            {lang === 'so' ? 'Dejinta, Doorka & Amniga' : 'Settings, RBAC & Security'}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {lang === 'so'
              ? 'Akoonnada maamulka (7 Roles), 2FA Authenticator, diiwaanka audit-ka, iyo backup'
              : 'Multi-role user accounts, Two-Factor Authentication, audit trails, payment settings, and backups'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddUserOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>{lang === 'so' ? 'Abuur Maamule' : 'Add Admin User'}</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-[#E5E9F0] rounded-xl w-fit">
        {(
          [
            { id: 'users', label: lang === 'so' ? 'Akoonnada & RBAC' : 'Users & Roles', icon: Shield },
            { id: 'security', label: lang === 'so' ? 'Password & 2FA' : 'Password & 2FA', icon: KeyRound },
            { id: 'audit', label: lang === 'so' ? 'Audit Logs' : 'Audit Logs', icon: FolderKanban },
            { id: 'system', label: lang === 'so' ? 'Lacagaha & Backup' : 'Gateways & Backup', icon: Database },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                subTab === t.id ? 'bg-[#10264A] text-white' : 'text-[#475569]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === 'users' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E9F0] text-[#64748B]">
                  <th className="py-2 pr-3 font-semibold">User</th>
                  <th className="py-2 pr-3 font-semibold">Role</th>
                  <th className="py-2 pr-3 font-semibold">2FA</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9F0]">
                {store.adminUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-[#10264A]">{u.name}</p>
                      <p className="font-mono text-[11px] text-[#64748B]">
                        @{u.username} · {u.email}
                      </p>
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={u.role}
                        onChange={(e) => handleUpdateUser(u, { role: e.target.value as AdminRole })}
                        className="px-2 py-1 border border-[#E5E9F0] rounded-md bg-white"
                      >
                        {VALID_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="font-mono text-[11px]">
                        {u.twoFactorEnabled ? 'Enabled' : 'Off'}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => handleUpdateUser(u, { active: !u.active })}
                        className="cursor-pointer"
                      >
                        <StatusBadge status={u.active ? 'Active' : 'Disabled'} />
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u)}
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-sm font-bold text-[#10264A]">
              RBAC Permissions Matrix (7 Roles)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {VALID_ROLES.map((role) => (
                <div key={role} className="p-3.5 rounded-xl bg-[#F4F6F9] border border-[#E5E9F0] space-y-1.5">
                  <p className="font-bold text-[#10264A]">{role}</p>
                  <p className="text-[11px] text-[#475569] leading-relaxed">
                    {ROLE_PERMISSIONS[role].join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
          <form onSubmit={handleUpdateOwnCreds} className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-sm font-bold text-[#10264A]">
              {lang === 'so' ? 'Beddel Username & Password' : 'Update Credentials'}
            </h2>
            <div>
              <label className="block font-medium text-[#475569] mb-1">Current Password</label>
              <input type="password" required value={curPass} onChange={(e) => setCurPass(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
            </div>
            <div>
              <label className="block font-medium text-[#475569] mb-1">Username</label>
              <input type="text" required value={newUsername} onChange={(e) => setNewUsername(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
            </div>
            <div>
              <label className="block font-medium text-[#475569] mb-1">New Password (optional)</label>
              <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
            </div>
            <button type="submit" className="px-4 py-2 font-semibold text-white bg-[#10264A] rounded-lg cursor-pointer">
              Update Password
            </button>
          </form>

          <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#10264A]">
                Two-Factor Authentication (TOTP)
              </h2>
              <StatusBadge status={currentUser.twoFactorEnabled ? 'Active' : 'Off'} />
            </div>

            {currentUser.twoFactorEnabled ? (
              <form onSubmit={handleDisable2fa} className="space-y-3">
                <p className="text-[#475569]">
                  2FA is currently active on your account (@{currentUser.username}).
                </p>
                <input
                  type="password"
                  required
                  placeholder="Confirm current password to disable 2FA"
                  value={disable2faPass}
                  onChange={(e) => setDisable2faPass(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg"
                />
                <button type="submit" className="px-4 py-2 font-semibold text-white bg-red-600 rounded-lg cursor-pointer">
                  Disable 2FA
                </button>
              </form>
            ) : totpSecret ? (
              <form onSubmit={handleVerify2fa} className="space-y-3">
                <p className="text-[#475569]">
                  Add this secret key to Google Authenticator or Authy, then enter the 6-digit code:
                </p>
                <div className="p-3 rounded-lg bg-[#F4F6F9] font-mono text-xs break-all text-[#10264A]">
                  Secret: {totpSecret}
                  {totpUri ? <span className="block text-[10px] text-[#64748B] mt-1">{totpUri}</span> : null}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="123456"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    className="flex-1 px-3 py-2 border border-[#E5E9F0] rounded-lg font-mono"
                  />
                  <button type="submit" className="px-4 py-2 font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer">
                    Verify & Enable
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <p className="text-[#475569]">
                  Protect your admin account with time-based one-time passcodes (RFC 6238 TOTP).
                </p>
                <button
                  type="button"
                  onClick={handleSetup2fa}
                  className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Enable 2FA Authenticator</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'audit' && (
        <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={auditSearch}
              onChange={(e) => {
                setAuditSearch(e.target.value);
                setAuditPage(1);
              }}
              placeholder="Filter logs by actor, action, or details..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-[#E5E9F0] rounded-lg"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E9F0] text-[#64748B]">
                  <th className="py-2 pr-3 font-semibold">Timestamp</th>
                  <th className="py-2 pr-3 font-semibold">Actor</th>
                  <th className="py-2 pr-3 font-semibold">Action</th>
                  <th className="py-2 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9F0]">
                {pagedLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-[#64748B] whitespace-nowrap">
                      {log.createdAt.replace('T', ' ').slice(0, 19)}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-[#10264A] whitespace-nowrap">
                      {log.actorUsername} <span className="font-normal text-[#64748B]">({log.actorRole})</span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-[#20A66B] whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="py-2.5 text-[#334155]">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar page={auditPage} totalItems={filteredLogs.length} pageSize={10} lang={lang} onPageChange={setAuditPage} />
        </div>
      )}

      {subTab === 'system' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
          <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-[#10264A]">
              Active Payment Gateways
            </h2>
            <div className="space-y-2">
              {VALID_PAYMENT_METHODS.map((pm) => {
                const checked = gateways.includes(pm);
                return (
                  <label key={pm} className="flex items-center justify-between p-2.5 rounded-lg bg-[#F4F6F9] cursor-pointer">
                    <span className="font-medium text-[#10264A]">{pm}</span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setGateways((prev) =>
                          checked ? prev.filter((item) => item !== pm) : [...prev, pm]
                        )
                      }
                    />
                  </label>
                );
              })}
            </div>
            <button type="button" onClick={saveGateways} className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-[#10264A] rounded-lg cursor-pointer">
              <Check className="w-3.5 h-3.5" />
              <span>Save Payment Gateways</span>
            </button>
          </div>

          <div className="bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-sm font-bold text-[#10264A]">
              Backup & Restore Management
            </h2>
            <p className="text-[#475569] leading-relaxed">
              Download a full JSON snapshot of courses, projects, students, bookings, e-books, transactions, and Website CMS settings, or restore from a previous backup.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={downloadBackup}
                className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download JSON Backup</span>
              </button>
              <label className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-[#10264A] bg-[#F4F6F9] border border-[#E5E9F0] rounded-lg cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Backup File</span>
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleRestoreFile(f);
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {addUserOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E5E9F0] rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E9F0]">
              <h2 className="font-display text-lg font-bold text-[#10264A]">Create Admin User</h2>
              <button type="button" onClick={() => setAddUserOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F4F6F9] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <input type="text" required placeholder="Full Name" value={uName} onChange={(e) => setUName(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              <input type="text" required placeholder="Username" value={uUsername} onChange={(e) => setUUsername(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              <input type="email" required placeholder="Email Address" value={uEmail} onChange={(e) => setUEmail(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              <select value={uRole} onChange={(e) => setURole(e.target.value as AdminRole)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg bg-white">
                {VALID_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <input type="password" required minLength={6} placeholder="Password (min 6 chars)" value={uPass} onChange={(e) => setUPass(e.target.value)} className="w-full px-3 py-2 border border-[#E5E9F0] rounded-lg" />
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E9F0]">
                <button type="button" onClick={() => setAddUserOpen(false)} className="px-4 py-2 font-semibold text-[#475569] bg-[#F4F6F9] rounded-lg cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 font-semibold text-white bg-[#20A66B] rounded-lg cursor-pointer">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
