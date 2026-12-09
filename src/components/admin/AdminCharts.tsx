import { useMemo, useState } from 'react';
import type { AdminStorePayload, Language, PaymentMethod } from '../../types';
import { VALID_PAYMENT_METHODS } from './adminConfig';

export function AdminCharts({ store, lang }: { store: AdminStorePayload; lang: Language }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const transactions = store.transactions || [];
  const paidTxs = transactions.filter((t) => t.status === 'Paid');

  // 1. Real monthly revenue series (last 6 months based on timestamps)
  const monthlyData = useMemo(() => {
    const map = new Map<string, { label: string; paid: number; pending: number; count: number }>();
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      map.set(key, { label, paid: 0, pending: 0, count: 0 });
    }
    transactions.forEach((tx) => {
      const key = (tx.createdAt || '').slice(0, 7);
      const bucket = map.get(key);
      if (bucket) {
        if (tx.status === 'Paid') bucket.paid += tx.amount;
        if (tx.status === 'Pending') bucket.pending += tx.amount;
        bucket.count += 1;
      }
    });
    return Array.from(map.values());
  }, [transactions]);

  const maxMonthlyVal = Math.max(100, ...monthlyData.map((d) => d.paid + d.pending));

  // 2. Revenue by Channel (Courses, E-Books, Consultations)
  const channelStats = useMemo(() => {
    const courseRev = paidTxs
      .filter((t) => t.type === 'Course')
      .reduce((s, t) => s + t.amount, 0);
    const ebookRev = paidTxs
      .filter((t) => t.type === 'E-Book')
      .reduce((s, t) => s + t.amount, 0);
    const consultRev = paidTxs
      .filter((t) => t.type === 'Consultation')
      .reduce((s, t) => s + t.amount, 0);
    const total = Math.max(1, courseRev + ebookRev + consultRev);
    return [
      {
        label: lang === 'so' ? 'Koorsooyinka' : 'Courses',
        amount: courseRev,
        pct: Math.round((courseRev / total) * 100),
        color: '#20A66B',
      },
      {
        label: lang === 'so' ? 'Buugaagta PDF' : 'E-Books',
        amount: ebookRev,
        pct: Math.round((ebookRev / total) * 100),
        color: '#10264A',
      },
      {
        label: lang === 'so' ? 'La-talinta' : 'Consultations',
        amount: consultRev,
        pct: Math.round((consultRev / total) * 100),
        color: '#FFC928',
      },
    ];
  }, [paidTxs, lang]);

  // 3. Payment Method Breakdown
  const gatewayBreakdown = useMemo(() => {
    const counts = new Map<PaymentMethod, { count: number; total: number }>();
    VALID_PAYMENT_METHODS.forEach((m) => counts.set(m, { count: 0, total: 0 }));
    paidTxs.forEach((tx) => {
      const cur = counts.get(tx.paymentMethod) || { count: 0, total: 0 };
      cur.count += 1;
      cur.total += tx.amount;
      counts.set(tx.paymentMethod, cur);
    });
    const maxAmt = Math.max(1, ...Array.from(counts.values()).map((v) => v.total));
    return VALID_PAYMENT_METHODS.map((method) => {
      const val = counts.get(method) || { count: 0, total: 0 };
      return {
        method,
        count: val.count,
        total: val.total,
        widthPct: Math.round((val.total / maxAmt) * 100),
      };
    });
  }, [paidTxs]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Monthly Revenue SVG Bar Chart */}
      <div className="lg:col-span-7 bg-white border border-[#E5E9F0] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-[#10264A]">
              {lang === 'so' ? 'Dakhliga Bilaha (6-dii Bilood ee Ugu Dambeysay)' : 'Revenue Performance (Last 6 Months)'}
            </h3>
            <p className="text-xs text-[#64748B]">
              {lang === 'so' ? 'Lacagaha la xaqiijiyay iyo kuwa sugaya' : 'Verified paid revenue vs pending verifications'}
            </p>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-medium text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#20A66B]" />
              <span>{lang === 'so' ? 'La Xaqiijiyay (Paid)' : 'Paid'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#FFC928]" />
              <span>{lang === 'so' ? 'Sugaya (Pending)' : 'Pending'}</span>
            </span>
          </div>
        </div>

        <div className="relative pt-2">
          <svg viewBox="0 0 540 200" className="w-full h-48 overflow-visible" role="img" aria-label="Monthly Revenue Chart">
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = 165 - ratio * 135;
              const val = Math.round(maxMonthlyVal * ratio);
              return (
                <g key={ratio}>
                  <line x1="42" y1={y} x2="525" y2={y} stroke="#E5E9F0" strokeDasharray="3 3" />
                  <text
                    x="36"
                    y={y + 4}
                    textAnchor="end"
                    className="fill-[#64748B] text-[10px] font-mono"
                  >
                    ${val}
                  </text>
                </g>
              );
            })}

            {monthlyData.map((m, idx) => {
              const x = 66 + idx * 78;
              const paidH = Math.max(2, (m.paid / maxMonthlyVal) * 135);
              const pendH = (m.pending / maxMonthlyVal) * 135;
              const paidY = 165 - paidH;
              const pendY = paidY - pendH;
              const isHovered = hoveredIdx === idx;
              return (
                <g
                  key={m.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x - 6}
                    y={24}
                    width={44}
                    height={145}
                    rx={6}
                    fill={isHovered ? '#F4F6F9' : 'transparent'}
                  />
                  {pendH > 0 && (
                    <rect x={x} y={pendY} width={32} height={pendH} rx={4} fill="#FFC928" />
                  )}
                  <rect
                    x={x}
                    y={paidY}
                    width={32}
                    height={paidH}
                    rx={4}
                    fill={isHovered ? '#10264A' : '#20A66B'}
                  />
                  <text
                    x={x + 16}
                    y="184"
                    textAnchor="middle"
                    className="fill-[#475569] text-[11px] font-medium"
                  >
                    {m.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {hoveredIdx !== null && monthlyData[hoveredIdx] && (
            <div className="mt-1 px-3 py-2 rounded-lg bg-[#10264A] text-white text-xs flex items-center justify-between tabular-nums">
              <span className="font-semibold">{monthlyData[hoveredIdx].label}</span>
              <span className="font-mono">
                Paid: ${monthlyData[hoveredIdx].paid} · Pending: ${monthlyData[hoveredIdx].pending} ({monthlyData[hoveredIdx].count} tx)
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Revenue Split & Payment Gateways */}
      <div className="lg:col-span-5 bg-white border border-[#E5E9F0] rounded-2xl p-5 flex flex-col justify-between space-y-5">
        <div className="space-y-3">
          <h3 className="font-display text-sm font-bold text-[#10264A]">
            {lang === 'so' ? 'Isha Dakhliga & Qaabka Lacag-bixinta' : 'Revenue Channels & Gateways'}
          </h3>

          <div className="space-y-2.5">
            {channelStats.map((ch) => (
              <div key={ch.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#334155]">{ch.label}</span>
                  <span className="font-mono font-semibold text-[#10264A] tabular-nums">
                    ${ch.amount} ({ch.pct}%)
                  </span>
                </div>
                <div className="h-2 bg-[#F4F6F9] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${ch.pct}%`, backgroundColor: ch.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[#E5E9F0] space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            {lang === 'so' ? 'Adeegyada Lacag-bixinta' : 'Payment Method Breakdown'}
          </p>
          <div className="space-y-1.5">
            {gatewayBreakdown.map((g) => (
              <div key={g.method} className="flex items-center justify-between gap-3 text-xs">
                <span className="text-[#334155] w-32 truncate">{g.method}</span>
                <div className="flex-1 h-1.5 bg-[#F4F6F9] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#10264A] rounded-full"
                    style={{ width: `${g.widthPct}%` }}
                  />
                </div>
                <span className="font-mono text-[#10264A] tabular-nums w-20 text-right">
                  ${g.total} ({g.count})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
