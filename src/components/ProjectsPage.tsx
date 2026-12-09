import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, MapPin, X } from 'lucide-react';
import type { Language, PageRoute, Project } from '../types';
import { ImageWithFallback } from './ImageWithFallback';
import { LeafEmblem, PageBanner } from './PageBanner';

interface ProjectsPageProps {
  projects: Project[];
  lang: Language;
  initialSelectedProject?: Project | null;
  onClearInitialProject?: () => void;
  onNavigate: (page: PageRoute) => void;
}

export function ProjectsPage({
  projects,
  lang,
  initialSelectedProject,
  onClearInitialProject,
  onNavigate,
}: ProjectsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeProject, setActiveProject] = useState<Project | null>(initialSelectedProject ?? null);

  useEffect(() => {
    if (initialSelectedProject) {
      setActiveProject(initialSelectedProject);
      onClearInitialProject?.();
    }
  }, [initialSelectedProject, onClearInitialProject]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category)));
    return ['ALL', ...cats];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'ALL') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <PageBanner
        title={lang === 'so' ? 'Mashaariicda Xarunta (Our Projects)' : 'Our Projects'}
        subtitle={
          lang === 'so'
            ? 'Tusaalooyin dhab ah, saamayn muuqata — nidaamyada waraabka, Greenhouses, iyo tamarta qorraxda'
            : 'Real examples, real impact across sustainable agricultural installations'
        }
      />

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1F5F2] rounded-lg w-fit">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === cat
                ? 'bg-white text-[#1B5E20] shadow-xs'
                : 'text-[#4A5D50] hover:text-[#102016]'
            }`}
          >
            {cat === 'ALL' ? (lang === 'so' ? 'Dhammaan Mashaariicda' : 'All Projects') : cat}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((project) => (
          <article
            key={project.id}
            onClick={() => setActiveProject(project)}
            className="group bg-white border border-[#E2EAE4] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#81C784] transition-colors cursor-pointer"
          >
            <div>
              <div className="aspect-[16/10] overflow-hidden border-b border-[#E2EAE4]">
                <ImageWithFallback
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                />
              </div>
              <div className="p-6 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5D50]">
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.location}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.year}</span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#102016] group-hover:text-[#1B5E20] transition-colors">
                  {project.title}
                </h2>
                <p className="text-sm text-[#4A5D50] leading-relaxed">{project.summary}</p>
              </div>
            </div>

            <div className="px-6 pb-5 pt-4 border-t border-[#E2EAE4] flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[#1B5E20] tabular-nums">
                {project.impactMetric}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E20]">
                <span>{lang === 'so' ? 'Akhri Faahfaahin' : 'Read More'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Screen 4 Bottom Consultation CTA Banner */}
      <div className="bg-[#EBF5EC] border border-[#C8E6C9] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <LeafEmblem className="w-12 h-12" />
          <div className="space-y-1">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#102016]">
              {lang === 'so' ? 'Ma leedahay Fikrad Mashruuc?' : 'Have a Project Idea?'}
            </h3>
            <p className="text-sm text-[#4A5D50]">
              {lang === 'so'
                ? 'Ka hel la-talin xirfadeysan kooxdayada si aad u bilowdo mashruucaaga beeraha.'
                : 'Get expert consultation from our team.'}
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

      {/* Detailed Project Case Study Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
        >
          <div className="bg-white border border-[#E2EAE4] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-[#E2EAE4] px-6 py-4 flex items-center justify-between gap-4 z-10">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs text-[#2E7D32] font-semibold">
                  <span>{activeProject.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {activeProject.location}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeProject.year}</span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#102016]">
                  {activeProject.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Xir"
                className="p-2 rounded-lg border border-[#E2EAE4] hover:bg-[#F8FAF9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeProject.galleryImages.map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="aspect-[16/10] rounded-xl overflow-hidden border border-[#E2EAE4]"
                  >
                    <ImageWithFallback
                      src={imgUrl}
                      alt={`${activeProject.title} - ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>

              <div className="bg-[#EBF5EC] border border-[#C8E6C9] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-[#4A5D50] block">
                    {lang === 'so' ? 'Natiijada Guud ee Mashruuca' : 'Headline Outcome'}
                  </span>
                  <span className="font-display text-lg font-bold text-[#1B5E20] tabular-nums">
                    {activeProject.impactMetric}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveProject(null);
                    onNavigate('booking');
                  }}
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-[#1B5E20] hover:bg-[#2E7D32] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {lang === 'so'
                    ? 'Ballanso La-taliye Mashruucan oo Kale ah'
                    : 'Request Similar Project Consultation'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h3 className="font-display text-base font-semibold text-[#102016]">
                    {lang === 'so' ? 'Caqabadihii Jiray' : 'Field Challenges'}
                  </h3>
                  <p className="text-sm text-[#4A5D50] leading-relaxed">
                    {activeProject.challenges}
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-base font-semibold text-[#102016]">
                    {lang === 'so' ? 'Xalka Injineernimo ee la Keenay' : 'Engineering Solution'}
                  </h3>
                  <p className="text-sm text-[#4A5D50] leading-relaxed">
                    {activeProject.solution}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#E2EAE4]">
                <h3 className="font-display text-base font-semibold text-[#102016]">
                  {lang === 'so' ? 'Natiijooyinkii ka Soo Baxay' : 'Measured Outcomes'}
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeProject.results.map((resItem) => (
                    <li
                      key={resItem}
                      className="flex items-start gap-2.5 text-sm text-[#102016] bg-[#F8FAF9] border border-[#E2EAE4] rounded-xl p-3.5"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-[#2E7D32] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{resItem}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
