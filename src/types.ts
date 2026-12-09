export type Language = 'so' | 'en';

export type PageRoute =
  | 'home'
  | 'courses'
  | 'projects'
  | 'booking'
  | 'about'
  | 'admin';

export type PaymentMethod =
  | 'EVC Plus'
  | 'Zaad'
  | 'Sahal'
  | 'E-Dahab'
  | 'Mastercard / Visa';

export interface Lesson {
  id: string;
  moduleTitle?: string;
  title: string;
  duration: string;
  isPreview?: boolean;
  summary: string;
  keyTakeaways: string[];
  pdfTitle?: string;
  videoUrl?: string;
  resourceUrl?: string;
  resourceName?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface CourseReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  level?: 'Beginner' | 'Advanced';
  instructor: string;
  duration: string;
  price: number;
  rating: number;
  studentsCount: number;
  image: string;
  previewVideoUrl?: string;
  previewRemoved?: boolean;
  description: string;
  outcomes: string[];
  lessons: Lesson[];
  quizzes?: QuizQuestion[];
  reviews: CourseReview[];
  featured?: boolean;
}

export interface Project {
  id: string;
  title: string;
  category: string;
  location: string;
  year: string;
  impactMetric: string;
  image: string;
  galleryImages: string[];
  summary: string;
  challenges: string;
  solution: string;
  results: string[];
  featured?: boolean;
}

export interface PdfResource {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  pages: number;
  price: number;
  image: string;
  fileUrl?: string;
  fileName?: string;
  previewVideoUrl?: string;
  description: string;
  highlights: string[];
}

export interface PdfPurchase {
  id: string;
  resourceId: string;
  resourceTitle: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  purchasedAt: string;
}

export interface Consultant {
  id: string;
  name: string;
  specialty: string;
  experienceYears: number;
  fee: number;
  location: string;
  image?: string;
  bio: string;
  availableDays: string[];
}

export interface Booking {
  id: string;
  referenceCode: string;
  consultantId: string;
  consultantName: string;
  date: string;
  timeSlot: string;
  format: 'Online / Zoom' | 'Toos / In-person';
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  notes: string;
  paymentMethod: PaymentMethod;
  amount: number;
  status: 'La Xaqiijiyay' | 'La Dhammeeyay' | 'La Baajiyay';
  createdAt: string;
}

export interface PublicBookingSlot {
  consultantId: string;
  date: string;
  timeSlot: string;
  status: Booking['status'];
}

export interface Enrollment {
  id: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  courseId: string;
  courseTitle: string;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  completedLessonIds: string[];
  enrolledAt: string;
  quizScore?: number;
  quizTotal?: number;
  quizPassed?: boolean;
  certificateId?: string;
  certificateIssuedAt?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface SiteSettings {
  heroBannerImage: string;
  heroHeadlineSo: string;
  heroHeadlineEn: string;
  heroSubtitleSo: string;
  heroSubtitleEn: string;
  location: string;
  phone: string;
  email: string;
  workingHours: string;
}

export interface AdminAuthRecord {
  username: string;
  passwordHash: string;
  updatedAt: string;
}

export interface PublicStoreData {
  courses: Course[];
  projects: Project[];
  consultants: Consultant[];
  bookedSlots: PublicBookingSlot[];
  pdfResources: PdfResource[];
  siteSettings: SiteSettings;
}

export interface StoreData {
  courses: Course[];
  projects: Project[];
  consultants: Consultant[];
  bookings: Booking[];
  enrollments: Enrollment[];
  pdfResources: PdfResource[];
  pdfPurchases: PdfPurchase[];
  contactMessages: ContactMessage[];
  siteSettings?: SiteSettings;
  adminAuth?: AdminAuthRecord;
}
