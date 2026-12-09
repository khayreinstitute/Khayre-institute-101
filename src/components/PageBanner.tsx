import type { ReactNode } from 'react';

interface PageBannerProps {
  title: string;
  subtitle: string;
  icon?: ReactNode;
  rightSlot?: ReactNode;
}

export function LeafEmblem({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <div
      className={`${className} rounded-full bg-gradient-to-br from-[#F4C430] via-[#81C784] to-[#2E7D32] p-0.5 shrink-0 flex items-center justify-center shadow-sm`}
      aria-hidden="true"
    >
      <div className="w-full h-full rounded-full bg-[#1B5E20] flex items-center justify-center">
        <svg viewBox="0 0 36 36" className="w-6 h-6 text-[#81C784]" fill="none">
          <path
            d="M18 30V15M18 15C18 9.5 23 5.5 29.5 5.5C29.5 12 25.5 17 19.5 17H18ZM18 20C18 15 13.5 11.5 7.5 11.5C7.5 17 11.5 21 17 21H18Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8 29.5C12.5 27.5 23.5 27.5 28 29.5"
            stroke="#F4C430"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

export function PageBanner({ title, subtitle, icon, rightSlot }: PageBannerProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#144A1A] via-[#1B5E20] to-[#2E7D32] text-white px-6 py-7 sm:px-8 sm:py-9 border border-[#1B5E20]">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 85% 20%, #81C784 0%, transparent 45%), radial-gradient(circle at 15% 90%, #F4C430 0%, transparent 40%)',
        }}
        aria-hidden="true"
      />
      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          {icon ?? <LeafEmblem className="w-14 h-14" />}
          <div className="space-y-1">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-white/85">{subtitle}</p>
          </div>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </div>
  );
}
