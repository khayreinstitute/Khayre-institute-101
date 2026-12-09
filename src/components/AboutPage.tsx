import { ArrowRight, CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, HERO_IMAGE } from '../data/seedData';
import type { Language, PageRoute, SiteSettings } from '../types';
import { ImageWithFallback } from './ImageWithFallback';
import { PageBanner } from './PageBanner';

interface AboutPageProps {
  siteSettings?: SiteSettings;
  lang: Language;
  onNavigate: (page: PageRoute) => void;
}

export function AboutPage({ siteSettings = DEFAULT_SITE_SETTINGS, lang, onNavigate }: AboutPageProps) {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      <PageBanner
        title={lang === 'so' ? 'About Us · Ku Saabsan Khayre Institute' : 'About Us'}
        subtitle={
          lang === 'so'
            ? `Aqoon · Hal-abuur · Saamayn Waarta — ${siteSettings.location}`
            : `Knowledge · Innovation · Impact — ${siteSettings.location}`
        }
      />

      {/* Who We Are */}
      <section className="bg-white border border-[#E2EAE4] rounded-2xl p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 space-y-5 flex flex-col justify-center">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102016]">
              {lang === 'so'
                ? siteSettings.aboutTitleSo || DEFAULT_SITE_SETTINGS.aboutTitleSo || 'Kuma Ayaan Nahay?'
                : siteSettings.aboutTitleEn || DEFAULT_SITE_SETTINGS.aboutTitleEn || 'Who We Are?'}
            </h2>
            <p className="text-base text-[#4A5D50] leading-relaxed">
              {lang === 'so'
                ? siteSettings.aboutBodySo ||
                  DEFAULT_SITE_SETTINGS.aboutBodySo ||
                  'Khayre Institute of Agri-Technology waxay u heellan tahay sidii beeralayda, dhalinyarada, iyo maalgashadayaasha loogu qalabayn lahaa aqoon beeraha ah oo wax-ku-ool ah iyo xirfadaha tiknoolajiyadda casriga ah.'
                : siteSettings.aboutBodyEn ||
                  DEFAULT_SITE_SETTINGS.aboutBodyEn ||
                  'Khayre Institute of Agriculture & Technology is dedicated to empowering individuals with practical agricultural knowledge and skills. We combine modern education with real farming experience to build a greener and prosperous future.'}
            </p>
            <p className="text-base text-[#4A5D50] leading-relaxed">
              {lang === 'so'
                ? `Xaruntayadu waxay ku taallaa ${siteSettings.location}, halkaas oo aan isku darno waxbarashada casriga ah, cilmi-baarista shaybaarka ciidda, iyo khibradda dhabta ah ee beeraha si loo dhiso mustaqbal cagaaran oo sugnaan cunto leh.`
                : `Based in ${siteSettings.location}, our demonstration farms serve as living laboratories for drip irrigation, greenhouse management, and solar cold storage.`}
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-[#E2EAE4]">
              <ImageWithFallback
                src={HERO_IMAGE}
                alt={`Khayre Institute Research Farm in ${siteSettings.location}`}
                className="w-full h-full object-cover"
                aspectClass="aspect-[16/10] lg:aspect-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Our Mission & Our Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E2EAE4] rounded-2xl p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-xl font-bold text-[#102016]">
            {lang === 'so' ? 'Himiladeenna (Our Mission)' : 'Our Mission'}
          </h3>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#1B5E20] mt-0.5 shrink-0" />
            <p className="text-sm sm:text-base text-[#4A5D50] leading-relaxed">
              {lang === 'so'
                ? siteSettings.missionSo ||
                  DEFAULT_SITE_SETTINGS.missionSo ||
                  'Inaan wax barno, tababarno, kuna dhiirrigelinno beeralayda, hal-abuurayaasha ganacsiga, iyo maalgashadayaasha adeegsiga beeraha casriga ah.'
                : siteSettings.missionEn ||
                  DEFAULT_SITE_SETTINGS.missionEn ||
                  'To educate, train and inspire farmers, entrepreneurs and investors in modern, water-smart agriculture.'}
            </p>
          </div>
        </div>

        <div className="bg-white border border-[#E2EAE4] rounded-2xl p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-xl font-bold text-[#102016]">
            {lang === 'so' ? 'Hiigsigeenna (Our Vision)' : 'Our Vision'}
          </h3>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#1B5E20] mt-0.5 shrink-0" />
            <p className="text-sm sm:text-base text-[#4A5D50] leading-relaxed">
              {lang === 'so'
                ? siteSettings.visionSo ||
                  DEFAULT_SITE_SETTINGS.visionSo ||
                  'Inaan noqonno xarunta ugu horreysa ee tiknoolajiyadda beeraha ee horseedda Soomaaliya cunto ku filan oo waarta.'
                : siteSettings.visionEn ||
                  DEFAULT_SITE_SETTINGS.visionEn ||
                  'A leading agricultural institute for a food-secure and sustainable Somalia.'}
            </p>
          </div>
        </div>
      </section>

      {/* Campus & Direct Contact Strip */}
      <section className="bg-white border border-[#E2EAE4] rounded-2xl p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EBF5EC] text-[#1B5E20] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs text-[#4A5D50]">{lang === 'so' ? 'Goobta Xarunta' : 'Headquarters'}</p>
            <p className="text-sm font-semibold text-[#102016]">{siteSettings.location}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EBF5EC] text-[#1B5E20] flex items-center justify-center shrink-0">
            <Phone className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs text-[#4A5D50]">{lang === 'so' ? 'Telefoonka' : 'Phone'}</p>
            <p className="text-sm font-semibold text-[#102016] font-mono">{siteSettings.phone}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EBF5EC] text-[#1B5E20] flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs text-[#4A5D50]">Email</p>
            <p className="text-sm font-semibold text-[#102016]">{siteSettings.email}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EBF5EC] text-[#1B5E20] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs text-[#4A5D50]">{lang === 'so' ? 'Saacadaha Shaqada' : 'Working Hours'}</p>
            <p className="text-sm font-semibold text-[#102016]">{siteSettings.workingHours}</p>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="bg-[#EBF5EC] border border-[#C8E6C9] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h3 className="font-display text-xl font-bold text-[#102016]">
            {lang === 'so'
              ? 'Ma leedahay fikrad mashruuc beeraha ah?'
              : 'Have a Project Idea?'}
          </h3>
          <p className="text-sm text-[#4A5D50]">
            {lang === 'so'
              ? 'Ka hel la-talin xirfadeysan kooxdayada injineerada iyo khubarada ciidda.'
              : 'Get expert consultation from our team of agronomists and irrigation engineers.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('booking')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
          >
            <span>{lang === 'so' ? 'Ballanso La-taliye' : 'Book Consultation'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="px-5 py-2.5 text-sm font-semibold text-[#1B5E20] bg-white border border-[#1B5E20]/30 hover:border-[#1B5E20] rounded-lg cursor-pointer"
          >
            {lang === 'so' ? 'Baro Koorsooyinka' : 'Explore Courses'}
          </button>
        </div>
      </section>
    </div>
  );
}
