import { ArrowRight, BookOpen, CalendarCheck, Sprout, Star, Users } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '../data/seedData';
import type { Course, Language, PageRoute, Project, SiteSettings } from '../types';
import { ImageWithFallback } from './ImageWithFallback';
import { LeafEmblem } from './PageBanner';

interface HomePageProps {
  courses: Course[];
  projects: Project[];
  siteSettings?: SiteSettings;
  lang: Language;
  onNavigate: (page: PageRoute) => void;
  onSelectCourse: (course: Course) => void;
  onSelectProject: (project: Project) => void;
}

export function HomePage({
  courses,
  projects,
  siteSettings = DEFAULT_SITE_SETTINGS,
  lang,
  onNavigate,
  onSelectCourse,
  onSelectProject,
}: HomePageProps) {
  const featuredCourses = courses.slice(0, 3);
  const featuredProjects = projects.slice(0, 4);

  const heroImage = siteSettings.heroBannerImage || DEFAULT_SITE_SETTINGS.heroBannerImage;
  const heroHeadline =
    lang === 'so'
      ? siteSettings.heroHeadlineSo || DEFAULT_SITE_SETTINGS.heroHeadlineSo
      : siteSettings.heroHeadlineEn || DEFAULT_SITE_SETTINGS.heroHeadlineEn;
  const heroSubtitle =
    lang === 'so'
      ? siteSettings.heroSubtitleSo || DEFAULT_SITE_SETTINGS.heroSubtitleSo
      : siteSettings.heroSubtitleEn || DEFAULT_SITE_SETTINGS.heroSubtitleEn;

  const stats = [
    {
      icon: Sprout,
      value: `${courses.length}+`,
      label: lang === 'so' ? 'Koorsooyin Tayeysan' : 'Agri-Tech Courses',
      context: lang === 'so' ? 'Waraab, Ciid & Greenhouses' : 'Irrigation, Soil & Greenhouses',
    },
    {
      icon: Users,
      value: siteSettings.statsLearnersValue || '1,000+',
      label: lang === 'so' ? 'Arday Qalin-jabisay' : 'Trained Learners',
      context: lang === 'so' ? 'Online iyo Toosba' : 'Online & On-farm cohorts',
    },
    {
      icon: BookOpen,
      value: siteSettings.statsProjectsValue || '50+',
      label: lang === 'so' ? 'Mashruuc la Fuliyay' : 'Field Projects',
      context: lang === 'so' ? 'Gobollada Soomaaliya' : 'Across Somalia regions',
    },
    {
      icon: CalendarCheck,
      value: siteSettings.statsExpertsValue || '20+',
      label: lang === 'so' ? 'Khubaro Beeraha ah' : 'Expert Support',
      context: lang === 'so' ? 'La-talin xirfadeysan' : '1-on-1 farm advisory',
    },
  ];

  return (
    <div>
      {/* 1. Clean Natural Orchard Hero Banner — photo first, subtle shadow scrim, motto & CTA buttons (zero green background box) */}
      <section className="bg-white border-b border-[#E2EAE4]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 lg:py-8">
          <div className="relative overflow-hidden rounded-2xl shadow-[0_14px_38px_-12px_rgba(16,32,22,0.22)] bg-white">
            <div className="relative w-full aspect-[16/9]">
              <ImageWithFallback
                src={heroImage}
                alt={
                  lang === 'so'
                    ? 'Beeralayda Khayre Institute oo muujinaya wax-soo-saarka babbaayga ee Garowe, Puntland'
                    : 'Khayre Institute grower showcasing healthy papaya harvest in Garowe, Puntland'
                }
                className="w-full h-full object-cover object-center"
                aspectClass="aspect-[16/9]"
              />
              {/* Subtle neutral shadow gradient on bottom-left only for crisp contrast while leaving farmer & orchard bright */}
              <div
                className="hidden sm:block absolute inset-0 bg-gradient-to-tr from-black/70 via-black/25 to-transparent pointer-events-none"
                aria-hidden="true"
              />
            </div>

            {/* Motto + Buttons overlaid smoothly on lower-left over subtle shadow on sm+, clean white panel below on tiny mobile */}
            <div className="p-5 sm:p-8 lg:p-11 sm:absolute sm:inset-x-0 sm:bottom-0 sm:max-w-[560px] flex flex-col justify-end space-y-3 sm:space-y-4">
              <p className="text-xs sm:text-sm font-semibold text-[#1B5E20] sm:text-white/90 sm:drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
                {lang === 'so'
                  ? 'Khayre Institute of Agri-Technology · Garowe, Puntland'
                  : 'Khayre Institute of Agri-Technology · Garowe, Puntland'}
              </p>

              <h1 className="font-display text-[clamp(1.6rem,3.3vw,2.85rem)] font-bold leading-[1.08] tracking-tight text-[#102016] sm:text-white sm:drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
                {heroHeadline}
              </h1>

              <p className="text-sm sm:text-[15px] text-[#4A5D50] sm:text-white/95 leading-relaxed max-w-md sm:drop-shadow-[0_1px_8px_rgba(0,0,0,0.65)]">
                {heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-[#102016] bg-[#F4C430] hover:bg-[#E5B622] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-md"
                >
                  <span>{lang === 'so' ? 'Baro Koorsooyinka' : 'Explore Courses'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('booking')}
                  className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-[#1B5E20] sm:text-white bg-[#F1F5F2] sm:bg-black/45 hover:bg-[#E3EFE5] sm:hover:bg-black/60 border border-[#C8DEC9] sm:border-white/50 rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer shadow-md sm:backdrop-blur-xs"
                >
                  {lang === 'so' ? 'Ballanso La-taliye' : 'Book Consultation'}
                </button>
              </div>
            </div>
          </div>

          {/* 2. Stats Strip directly below hero */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-10 pt-8 border-t border-[#E2EAE4]">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EBF5EC] text-[#1B5E20] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-[#102016] tabular-nums leading-tight">
                      {stat.value}
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-[#102016]">
                      {stat.label}
                    </div>
                    <div className="text-xs text-[#4A5D50]">{stat.context}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Our Courses */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102016]">
              {lang === 'so' ? 'Koorsooyinka Xarunta' : 'Our Courses'}
            </h2>
            <p className="text-sm sm:text-base text-[#4A5D50]">
              {lang === 'so'
                ? 'Koorsooyin dhammaystiran oo loogu talagalay beeralayda, ardayda, iyo ganacsatada'
                : 'Comprehensive courses for everyone — start from basics or master commercial systems'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#1B5E20] hover:text-[#2E7D32] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{lang === 'so' ? 'Dhammaan Koorsooyinka & PDF' : 'All Courses & PDF'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredCourses.map((course) => (
            <article
              key={course.id}
              className="bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#81C784] transition-colors"
            >
              <div>
                <div
                  onClick={() => onSelectCourse(course)}
                  className="aspect-[16/10] overflow-hidden border-b border-[#E2EAE4] cursor-pointer"
                >
                  <ImageWithFallback
                    src={course.image}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2.5">
                  <div className="text-xs text-[#4A5D50] tabular-nums">
                    {course.category} · {course.duration}
                  </div>
                  <h3
                    onClick={() => onSelectCourse(course)}
                    className="font-display text-lg font-bold text-[#102016] leading-snug hover:text-[#1B5E20] cursor-pointer"
                  >
                    {course.title}
                  </h3>
                  <p className="text-xs text-[#4A5D50] line-clamp-2">{course.description}</p>
                </div>
              </div>
              <div className="px-5 pb-5 pt-3 border-t border-[#E2EAE4] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {course.discountPercent && course.discountPercent > 0 ? (
                    <>
                      <span className="font-display text-lg font-bold text-[#1B5E20] tabular-nums">
                        ${Math.round(course.price * (1 - course.discountPercent / 100))}
                      </span>
                      <span className="text-xs line-through text-[#4A5D50] tabular-nums">
                        ${course.price}
                      </span>
                    </>
                  ) : (
                    <span className="font-display text-lg font-bold text-[#1B5E20] tabular-nums">
                      ${course.price}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs text-[#4A5D50] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#F4C430] text-[#F4C430]" />
                    {course.rating.toFixed(1)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCourse(course)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{lang === 'so' ? 'Isku Qor Hadda' : 'Enroll Now'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Our Projects & About Teaser */}
      <section className="bg-white border-y border-[#E2EAE4]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102016]">
                {lang === 'so' ? 'Mashaariicda la Fuliyay' : 'Our Projects'}
              </h2>
              <p className="text-sm sm:text-base text-[#4A5D50]">
                {lang === 'so'
                  ? 'Tusaalooyin dhab ah iyo saamaynta laga gaaray gobollada dalka'
                  : 'Real examples, real impact across agricultural communities'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#1B5E20] hover:text-[#2E7D32] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{lang === 'so' ? 'Dhammaan Mashaariicda' : 'All Projects'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                onClick={() => onSelectProject(project)}
                className="group bg-[#F8FAF9] border border-[#E2EAE4] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#81C784] transition-colors cursor-pointer"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden border-b border-[#E2EAE4]">
                    <ImageWithFallback
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-[11px] text-[#4A5D50] tabular-nums">
                      {project.location} · {project.year}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#102016] leading-snug group-hover:text-[#1B5E20]">
                      {project.title}
                    </h3>
                    <p className="text-xs text-[#4A5D50] line-clamp-2">{project.summary}</p>
                  </div>
                </div>
                <div className="px-4 pb-4 pt-2 flex items-center justify-between text-xs font-semibold text-[#1B5E20]">
                  <span>{lang === 'so' ? 'Akhri Faahfaahin' : 'Read More'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </article>
            ))}
          </div>

          <div className="bg-[#EBF5EC] border border-[#C8E6C9] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <LeafEmblem className="w-12 h-12" />
              <div className="space-y-1">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#102016]">
                  {lang === 'so'
                    ? 'Ma leedahay Fikrad Mashruuc Beeraha ah?'
                    : 'Have a Project Idea?'}
                </h3>
                <p className="text-sm text-[#4A5D50]">
                  {lang === 'so'
                    ? 'Ka hel la-talin xirfadeysan kooxdayada ama baro wax badan oo ku saabsan Khayre Institute.'
                    : 'Get expert consultation from our team or learn more about Khayre Institute.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg cursor-pointer"
              >
                <span>{lang === 'so' ? 'Ballanso La-taliye' : 'Book Consultation'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-5 py-2.5 text-sm font-semibold text-[#1B5E20] bg-white border border-[#1B5E20]/30 hover:border-[#1B5E20] rounded-lg cursor-pointer"
              >
                About Us
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
