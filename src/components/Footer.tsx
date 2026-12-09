import { DEFAULT_SITE_SETTINGS } from '../data/seedData';
import type { Language, PageRoute, SiteSettings } from '../types';

interface FooterProps {
  siteSettings?: SiteSettings;
  onNavigate: (page: PageRoute) => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
}

export function Footer({
  siteSettings = DEFAULT_SITE_SETTINGS,
  onNavigate,
  lang,
  onChangeLang,
}: FooterProps) {
  const go = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-white border-t border-[#E2EAE4] mt-16 no-print">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-[#E2EAE4]">
          <div className="md:col-span-2 space-y-3">
            <span className="font-display text-lg font-bold text-[#1B5E20] block">
              Khayre Institute of Agri-Technology
            </span>
            <p className="text-sm text-[#4A5D50] max-w-md leading-relaxed">
              {lang === 'so'
                ? siteSettings.footerDescriptionSo ||
                  DEFAULT_SITE_SETTINGS.footerDescriptionSo ||
                  'Xarun waxbarasho, cilmi-baaris, iyo la-talin beeraha casriga ah oo u heellan horumarinta wax-soo-saarka beeralayda, ardayda, iyo maalgashadayaasha.'
                : siteSettings.footerDescriptionEn ||
                  DEFAULT_SITE_SETTINGS.footerDescriptionEn ||
                  'Dedicated to empowering farmers, students, and agribusinesses with practical agricultural technology, education, and consulting.'}
            </p>
            <p className="text-xs text-[#4A5D50]">
              {siteSettings.location} · {siteSettings.phone} · {siteSettings.email}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#102016]">
              {lang === 'so' ? 'Qaybaha Websaydhka' : 'Pages'}
            </h3>
            <ul className="space-y-2 text-sm text-[#4A5D50]">
              <li>
                <button type="button" onClick={() => go('home')} className="hover:text-[#1B5E20] cursor-pointer">
                  {lang === 'so' ? 'Bogga Hore' : 'Home'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('courses')} className="hover:text-[#1B5E20] cursor-pointer">
                  {lang === 'so' ? 'Koorsooyinka & PDF' : 'Courses & PDF'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('projects')} className="hover:text-[#1B5E20] cursor-pointer">
                  {lang === 'so' ? 'Mashaariicda' : 'Projects'}
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#102016]">
              {lang === 'so' ? 'La-talin & Luuqadda' : 'Advisory & Language'}
            </h3>
            <ul className="space-y-2 text-sm text-[#4A5D50]">
              <li>
                <button type="button" onClick={() => go('booking')} className="hover:text-[#1B5E20] cursor-pointer">
                  {lang === 'so' ? 'Ballanso La-taliye' : 'Book Consultation'}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('about')} className="hover:text-[#1B5E20] cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('admin')} className="hover:text-[#1B5E20] cursor-pointer font-medium text-[#1B5E20]">
                  {lang === 'so' ? 'Admin Portal' : 'Admin Portal'}
                </button>
              </li>
              <li className="pt-2">
                <div className="inline-flex items-center gap-1 p-1 bg-[#F8FAF9] border border-[#E2EAE4] rounded-lg">
                  <button
                    type="button"
                    onClick={() => onChangeLang('so')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      lang === 'so' ? 'bg-white text-[#1B5E20] shadow-xs' : 'text-[#4A5D50]'
                    }`}
                  >
                    Soomaali
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeLang('en')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      lang === 'en' ? 'bg-white text-[#1B5E20] shadow-xs' : 'text-[#4A5D50]'
                    }`}
                  >
                    English
                  </button>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#4A5D50]">
          <span>
            {siteSettings.copyrightText || '© 2026 Khayre Institute of Agri-Technology.'}{' '}
            {lang === 'so' ? 'Xuquuqda oo dhan way xifdisan tahay.' : 'All rights reserved.'}
          </span>
          <span>
            {(siteSettings.enabledPaymentMethods?.length
              ? siteSettings.enabledPaymentMethods
              : ['EVC Plus', 'Zaad', 'Sahal', 'E-Dahab', 'Mastercard / Visa']
            ).join(' · ')}
          </span>
        </div>
      </div>
    </footer>
  );
}
