import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Play,
  Smartphone,
  X,
} from 'lucide-react';
import type { Language, PaymentMethod, PdfPurchase, PdfResource } from '../types';
import { ImageWithFallback } from './ImageWithFallback';
import { PageBanner } from './PageBanner';

interface PdfStorePageProps {
  resources: PdfResource[];
  purchasedIds?: string[];
  lang: Language;
  enabledPaymentMethods?: PaymentMethod[];
  onPurchased: (purchase: PdfPurchase) => void;
  embedded?: boolean;
}

const DEFAULT_PAYMENT_METHODS: PaymentMethod[] = [
  'EVC Plus',
  'Zaad',
  'Sahal',
  'E-Dahab',
  'Mastercard / Visa',
];

export function PdfStorePage({
  resources,
  purchasedIds = [],
  lang,
  enabledPaymentMethods,
  onPurchased,
  embedded = false,
}: PdfStorePageProps) {
  const paymentMethods =
    enabledPaymentMethods && enabledPaymentMethods.length > 0
      ? enabledPaymentMethods
      : DEFAULT_PAYMENT_METHODS;
  const [selectedResource, setSelectedResource] = useState<PdfResource | null>(null);
  const [previewVideoItem, setPreviewVideoItem] = useState<PdfResource | null>(null);
  const [localOwnedIds, setLocalOwnedIds] = useState<string[]>([]);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(paymentMethods[0]);
  const [paymentAccount, setPaymentAccount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedPurchase, setCompletedPurchase] = useState<PdfPurchase | null>(null);

  const downloadResourceFile = (resource: PdfResource) => {
    if (resource.fileUrl) {
      const a = document.createElement('a');
      a.href = resource.fileUrl;
      a.download = resource.fileName || `${resource.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    const content = [
      'KHAYRE INSTITUTE OF AGRI-TECHNOLOGY — DIGITAL RESOURCE',
      '====================================================================',
      `Title: ${resource.title}`,
      `Subtitle: ${resource.subtitle}`,
      `Category: ${resource.category} | Pages: ${resource.pages}`,
      '',
      'OVERVIEW:',
      resource.description,
      '',
      'KEY CHAPTERS & FIELD GUIDES:',
      ...resource.highlights.map((h, i) => `${i + 1}. ${h}`),
      '',
      'Garowe, Puntland, Somalia · info@khayreinstitute.so · 906775440',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${resource.id}-khayre-institute.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResource) return;
    setErrorMsg(null);
    if (!buyerName.trim() || !buyerEmail.includes('@') || buyerPhone.trim().length < 7) {
      setErrorMsg(
        lang === 'so'
          ? 'Fadlan buuxi magacaaga, email sax ah, iyo lambarka taleefanka.'
          : 'Please enter a valid name, email address, and phone number.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/pdf-purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resourceId: selectedResource.id,
          buyerName,
          buyerEmail,
          buyerPhone,
          paymentMethod,
          paymentAccount,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Cilad ayaa ka dhacday iibsiga.');
      } else {
        const purchase = data as PdfPurchase;
        setCompletedPurchase(purchase);
        if ((purchase.paymentStatus || 'Paid') === 'Paid') {
          setLocalOwnedIds((prev) =>
            prev.includes(selectedResource.id) ? prev : [...prev, selectedResource.id]
          );
        }
        onPurchased(purchase);
      }
    } catch {
      setErrorMsg('Xiriirka server-ka ayaa go’ay. Fadlan isku day mar kale.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={embedded ? 'space-y-8' : 'max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10'}>
      {!embedded && (
        <PageBanner
          title={lang === 'so' ? 'PDF Store · Dukaanka Buugaagta' : 'PDF Store'}
          subtitle={
            lang === 'so'
              ? 'Soo deji tilmaamaha beeraha, buugaagta Greenhouses, iyo qorshayaasha ganacsiga'
              : 'Download practical agricultural manuals, templates, and seasonal calendars'
          }
          icon={
            <div className="w-14 h-14 rounded-2xl bg-white text-[#1B5E20] flex flex-col items-center justify-center shrink-0 shadow-sm">
              <FileText className="w-6 h-6 text-[#DC2626]" />
              <span className="text-[10px] font-bold tracking-wider text-[#DC2626]">PDF</span>
            </div>
          }
        />
      )}

      {/* Resources Grid */}
      {resources.length === 0 ? (
        <div className="bg-white border border-[#E2EAE4] rounded-2xl p-12 text-center text-sm text-[#4A5D50]">
          {lang === 'so' ? 'Wali buugaag PDF ah laguma darin.' : 'No PDF manuals available yet.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {resources.map((item) => {
            const isOwned =
              item.price === 0 || purchasedIds.includes(item.id) || localOwnedIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#81C784] transition-colors"
              >
                <div>
                  {item.image ? (
                    <div className="aspect-[4/3] overflow-hidden border-b border-[#E2EAE4] relative">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] border-b border-[#E2EAE4] bg-[#EBF5EC] p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <FileText className="w-7 h-7 text-[#1B5E20]" />
                        <span className="font-mono text-xs font-semibold text-[#1B5E20] tabular-nums">
                          PDF · {item.pages}p
                        </span>
                      </div>
                      <p className="font-display text-base font-bold text-[#102016] line-clamp-2">
                        {item.title}
                      </p>
                    </div>
                  )}

                  <div className="p-5 space-y-2.5">
                    <div className="text-xs text-[#4A5D50] tabular-nums">
                      {item.category} · {item.pages} {lang === 'so' ? 'Bog' : 'Pages'}
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#102016] leading-snug">
                      {item.title}
                    </h2>
                    <p className="text-xs font-medium text-[#2E7D32]">{item.subtitle}</p>
                    <p className="text-xs text-[#4A5D50] leading-relaxed line-clamp-3">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#E2EAE4] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#4A5D50]">
                      {lang === 'so' ? 'Qiimaha' : 'Price'}
                    </span>
                    <span className="font-display text-2xl font-bold text-[#102016] tabular-nums">
                      {item.price === 0 ? (lang === 'so' ? 'Bilaash' : 'Free') : `$${item.price}`}
                    </span>
                  </div>

                  {item.previewVideoUrl && (
                    <button
                      type="button"
                      onClick={() => setPreviewVideoItem(item)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-[#1B5E20] bg-[#F8FAF9] border border-[#E2EAE4] hover:border-[#1B5E20] rounded-lg transition-colors cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{lang === 'so' ? 'Muuqaal Hordhac ah' : 'Watch Preview'}</span>
                    </button>
                  )}

                  {isOwned ? (
                    <button
                      type="button"
                      onClick={() => downloadResourceFile(item)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-semibold text-[#1B5E20] bg-[#F1F5F2] border border-[#1B5E20] hover:bg-[#E3EFE5] rounded-lg transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{lang === 'so' ? 'Soo Deji Hadda' : 'Download Resource'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedResource(item);
                        setCompletedPurchase(null);
                        setErrorMsg(null);
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg transition-colors cursor-pointer"
                    >
                      <span>{lang === 'so' ? 'Iibso Hadda' : 'Buy Now'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Optional Preview Video Modal for PDF */}
      {previewVideoItem && previewVideoItem.previewVideoUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={previewVideoItem.title}
        >
          <div className="bg-white border border-[#E2EAE4] rounded-2xl max-w-2xl w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2EAE4]">
              <h3 className="font-display text-lg font-bold text-[#102016]">
                {previewVideoItem.title} — {lang === 'so' ? 'Muuqaal Hordhac ah' : 'Preview'}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewVideoItem(null)}
                aria-label="Xir"
                className="p-2 rounded-lg border border-[#E2EAE4] hover:bg-[#F8FAF9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <video
              src={previewVideoItem.previewVideoUrl}
              controls
              className="w-full rounded-xl bg-black aspect-video"
            />
          </div>
        </div>
      )}

      {/* PDF Purchase Checkout Modal */}
      {selectedResource && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={selectedResource.title}
        >
          <div className="bg-white border border-[#E2EAE4] rounded-2xl max-w-lg w-full p-6 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2EAE4]">
              <div>
                <p className="text-xs font-semibold text-[#2E7D32]">
                  {selectedResource.category} · ${selectedResource.price}
                </p>
                <h2 className="font-display text-xl font-bold text-[#102016]">
                  {selectedResource.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedResource(null)}
                aria-label="Xir"
                className="p-2 rounded-lg border border-[#E2EAE4] hover:bg-[#F8FAF9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {completedPurchase ? (
              <div className="space-y-5">
                <div
                  className={`rounded-xl p-5 space-y-2 border ${
                    (completedPurchase.paymentStatus || 'Paid') === 'Paid'
                      ? 'bg-[#F1F5F2] border-[#81C784]'
                      : 'bg-amber-50 border-amber-300'
                  }`}
                >
                  <div
                    className={`flex items-center gap-2 font-semibold text-sm ${
                      (completedPurchase.paymentStatus || 'Paid') === 'Paid'
                        ? 'text-[#1B5E20]'
                        : 'text-amber-800'
                    }`}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>
                      {(completedPurchase.paymentStatus || 'Paid') === 'Paid'
                        ? lang === 'so'
                          ? 'Lacag-bixintaada waa la xaqiijiyay!'
                          : 'Payment confirmed! Your PDF is ready.'
                        : lang === 'so'
                        ? 'Lacag-bixintaadu waxay sugaysaa xaqiijinta maamulka.'
                        : 'Payment pending administrative verification.'}
                    </span>
                  </div>
                  <p className="text-xs text-[#4A5D50]">
                    {completedPurchase.resourceTitle} · {completedPurchase.paymentMethod} ($
                    {completedPurchase.amountPaid}) · {completedPurchase.paymentStatus || 'Paid'}
                  </p>
                </div>

                {(completedPurchase.paymentStatus || 'Paid') === 'Paid' && (
                  <button
                    type="button"
                    onClick={() => downloadResourceFile(selectedResource)}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{lang === 'so' ? 'Soo Deji Buugga Hadda' : 'Download PDF Guide Now'}</span>
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-4">
                <div className="bg-[#F8FAF9] border border-[#E2EAE4] rounded-xl p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-[#102016]">
                    {lang === 'so' ? 'Waxyaabaha ku jira buugga:' : 'Included in this guide:'}
                  </p>
                  {selectedResource.highlights.map((h) => (
                    <div key={h} className="flex items-center gap-2 text-xs text-[#4A5D50]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                    {lang === 'so' ? 'Magaca Oo Buuxa' : 'Full Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Maxamed Cali"
                    className="w-full px-3 py-2 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="magaca@example.com"
                      className="w-full px-3 py-2 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                      {lang === 'so' ? 'Telefoonka' : 'Phone'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="906775440"
                      className="w-full px-3 py-2 text-sm border border-[#E2EAE4] rounded-lg focus:outline-none focus:border-[#1B5E20]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4A5D50] mb-2">
                    {lang === 'so' ? 'Habka Lacag-bixinta' : 'Payment Method'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {paymentMethods.map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setPaymentMethod(pm)}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border text-left cursor-pointer ${
                          paymentMethod === pm
                            ? 'border-[#1B5E20] bg-[#F1F5F2] text-[#1B5E20]'
                            : 'border-[#E2EAE4] text-[#4A5D50]'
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
                      : `${paymentMethod} ${lang === 'so' ? 'Lambarka' : 'Number'}`}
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
                        paymentMethod === 'Mastercard / Visa' ? '4532 8910 2231 1902' : '906775440'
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
                  className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {submitting
                    ? lang === 'so'
                      ? 'Waa la xaqiijinayaa...'
                      : 'Processing...'
                    : `${lang === 'so' ? 'Bixi oo Soo Deji' : 'Pay & Download'} · $${selectedResource.price}`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
