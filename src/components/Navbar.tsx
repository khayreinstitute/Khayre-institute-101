import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { Language, PageRoute, SiteSettings } from '../types';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  lang: Language;
  siteSettings?: SiteSettings;
}

export function Navbar({ currentPage, onNavigate, lang, siteSettings }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const showProjects = siteSettings?.navShowProjects !== false;
  const showAbout = siteSettings?.navShowAbout !== false;

  const navItems: { id: PageRoute; labelSo: string; labelEn: string }[] = [
    { id: 'home', labelSo: 'Bogga Hore', labelEn: 'Home' },
    { id: 'courses', labelSo: 'Koorsooyinka', labelEn: 'Courses' },
    ...(showProjects ? [{ id: 'projects' as PageRoute, labelSo: 'Mashaariicda', labelEn: 'Projects' }] : []),
    ...(showAbout ? [{ id: 'about' as PageRoute, labelSo: 'About Us', labelEn: 'About Us' }] : []),
    { id: 'admin', labelSo: 'Admin', labelEn: 'Admin' },
  ];

  const handleNav = (id: PageRoute) => {
    onNavigate(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2EAE4] no-print">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand mark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#1B5E20] hover:text-[#2E7D32] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20]"
        >
          <span
            className="w-7 h-7 rounded-full bg-[#1B5E20] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#81C784]" fill="none">
              <path
                d="M12 20V10M12 10C12 6.5 15.5 4 19.5 4C19.5 8 17 11 13 11H12ZM12 13.5C12 10.5 9 8.5 5 8.5C5 12 7.5 14.5 11 14.5H12Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>Khayre Institute</span>
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B5E20] ${
                  active
                    ? 'text-[#1B5E20] border-[#1B5E20]'
                    : 'text-[#4A5D50] border-transparent hover:text-[#102016] hover:border-[#81C784]'
                }`}
              >
                {lang === 'so' ? item.labelSo : item.labelEn}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('booking')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20]"
          >
            {lang === 'so' ? 'Ballanso La-taliye' : 'Book Consultation'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Xir liiska' : 'Fur liiska'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2EAE4] text-[#102016] hover:bg-[#F8FAF9] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2EAE4] bg-white px-4 py-4 space-y-1">
          {[
            { id: 'home' as PageRoute, label: lang === 'so' ? 'Bogga Hore' : 'Home' },
            { id: 'courses' as PageRoute, label: lang === 'so' ? 'Koorsooyinka' : 'Courses' },
            ...(showProjects ? [{ id: 'projects' as PageRoute, label: lang === 'so' ? 'Mashaariicda' : 'Projects' }] : []),
            { id: 'booking' as PageRoute, label: lang === 'so' ? 'Ballanso La-taliye' : 'Book Consultation' },
            ...(showAbout ? [{ id: 'about' as PageRoute, label: 'About Us' }] : []),
            { id: 'admin' as PageRoute, label: 'Admin Portal' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentPage === item.id ? 'bg-[#F1F5F2] text-[#1B5E20]' : 'text-[#4A5D50]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
