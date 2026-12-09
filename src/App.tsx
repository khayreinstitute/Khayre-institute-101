import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { DEFAULT_SITE_SETTINGS, INITIAL_STORE_DATA } from './data/seedData';
import type {
  Course,
  Language,
  PageRoute,
  Project,
  PublicStoreData,
} from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { CoursesPage } from './components/CoursesPage';
import { ProjectsPage } from './components/ProjectsPage';
import { BookingPage } from './components/BookingPage';
import { AboutPage } from './components/AboutPage';

const AdminPortal = lazy(() => import('./components/AdminPortal'));

const INITIAL_PUBLIC_DATA: PublicStoreData = {
  courses: INITIAL_STORE_DATA.courses,
  projects: INITIAL_STORE_DATA.projects,
  consultants: INITIAL_STORE_DATA.consultants,
  bookedSlots: INITIAL_STORE_DATA.bookings.map((b) => ({
    consultantId: b.consultantId,
    date: b.date,
    timeSlot: b.timeSlot,
    status: b.status,
  })),
  pdfResources: INITIAL_STORE_DATA.pdfResources,
  siteSettings: DEFAULT_SITE_SETTINGS,
};

export default function App() {
  const [store, setStore] = useState<PublicStoreData>(INITIAL_PUBLIC_DATA);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<PageRoute>(() => {
    if (
      typeof window !== 'undefined' &&
      (window.location.hash === '#admin' || window.location.pathname === '/admin')
    ) {
      return 'admin';
    }
    return 'home';
  });
  const [lang, setLang] = useState<Language>('so');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const loadStore = useCallback(async () => {
    try {
      const res = await fetch('/api/store');
      if (res.ok) {
        const data = (await res.json()) as PublicStoreData;
        setStore(data);
      }
    } catch {
      // Fallback smoothly to initial seed data if server unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStore();
  }, [loadStore]);

  useEffect(() => {
    if (store.siteSettings?.seoTitle) {
      document.title = store.siteSettings.seoTitle;
    }
    if (store.siteSettings?.seoDescription) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) {
        meta.setAttribute('content', store.siteSettings.seoDescription);
      }
    }
  }, [store.siteSettings?.seoTitle, store.siteSettings?.seoDescription]);

  const navigate = (page: PageRoute) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      window.location.hash = page === 'admin' ? 'admin' : '';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-[#102016]">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigate}
        lang={lang}
        siteSettings={store.siteSettings}
      />

      <main className="flex-1">
        {loading && currentPage !== 'home' ? (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
            <div className="h-48 rounded-2xl bg-white border border-[#E2EAE4] animate-pulse" />
          </div>
        ) : (
          <>
            {currentPage === 'home' && (
              <HomePage
                courses={store.courses}
                projects={store.projects}
                siteSettings={store.siteSettings}
                lang={lang}
                onNavigate={navigate}
                onSelectCourse={(course) => {
                  setSelectedCourse(course);
                  navigate('courses');
                }}
                onSelectProject={(project) => {
                  setSelectedProject(project);
                  navigate('projects');
                }}
              />
            )}

            {currentPage === 'courses' && (
              <CoursesPage
                courses={store.courses}
                pdfResources={store.pdfResources}
                siteSettings={store.siteSettings}
                lang={lang}
                initialSelectedCourse={selectedCourse}
                onClearInitialCourse={() => setSelectedCourse(null)}
                onEnrolled={() => {
                  loadStore();
                }}
                onPdfPurchased={() => {
                  // Purchase tracked server-side & locally in PdfStorePage
                }}
              />
            )}

            {currentPage === 'projects' && (
              <ProjectsPage
                projects={store.projects}
                lang={lang}
                initialSelectedProject={selectedProject}
                onClearInitialProject={() => setSelectedProject(null)}
                onNavigate={navigate}
              />
            )}

            {currentPage === 'booking' && (
              <BookingPage
                consultants={store.consultants}
                existingBookings={store.bookedSlots}
                lang={lang}
                enabledPaymentMethods={store.siteSettings.enabledPaymentMethods}
                onBookingCreated={(booking) => {
                  setStore((prev) => ({
                    ...prev,
                    bookedSlots: [
                      {
                        consultantId: booking.consultantId,
                        date: booking.date,
                        timeSlot: booking.timeSlot,
                        status: booking.status,
                      },
                      ...prev.bookedSlots,
                    ],
                  }));
                }}
              />
            )}

            {currentPage === 'about' && (
              <AboutPage
                siteSettings={store.siteSettings}
                lang={lang}
                onNavigate={navigate}
              />
            )}

            {currentPage === 'admin' && (
              <Suspense
                fallback={
                  <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16">
                    <div className="h-48 rounded-2xl bg-white border border-[#E2EAE4] animate-pulse" />
                  </div>
                }
              >
                <AdminPortal
                  lang={lang}
                  onChangeLang={setLang}
                  onPublicRefresh={loadStore}
                  onNavigatePublic={navigate}
                />
              </Suspense>
            )}
          </>
        )}
      </main>

      <Footer
        siteSettings={store.siteSettings}
        onNavigate={navigate}
        lang={lang}
        onChangeLang={setLang}
      />
    </div>
  );
}
