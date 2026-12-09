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

export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded';

export type AdminRole =
  | 'Super Admin'
  | 'Admin'
  | 'Course Manager'
  | 'Finance Manager'
  | 'Consultant Manager'
  | 'Content Manager'
  | 'Student Support';

export type AdminPermission =
  | 'dashboard'
  | 'students'
  | 'courses'
  | 'ebooks'
  | 'finance'
  | 'consultations'
  | 'projects'
  | 'certificates'
  | 'cms'
  | 'messages'
  | 'reports'
  | 'settings';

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
  discountPercent?: number;
  published?: boolean;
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
  paymentStatus?: PaymentStatus;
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
  paymentStatus?: PaymentStatus;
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
  paymentStatus?: PaymentStatus;
  amountPaid: number;
  completedLessonIds: string[];
  enrolledAt: string;
  quizScore?: number;
  quizTotal?: number;
  quizPassed?: boolean;
  certificateId?: string;
  certificateIssuedAt?: string;
}

export interface PaymentTransaction {
  id: string;
  referenceCode: string;
  type: 'Course' | 'E-Book' | 'Consultation';
  itemId: string;
  itemTitle: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  paymentAccount?: string;
  amount: number;
  status: PaymentStatus;
  verifiedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  inquiryType?: 'General' | 'Student' | 'Consultation';
  status?: 'Unread' | 'Read' | 'Resolved';
  replyNote?: string;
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
  aboutTitleSo?: string;
  aboutTitleEn?: string;
  aboutBodySo?: string;
  aboutBodyEn?: string;
  missionSo?: string;
  missionEn?: string;
  visionSo?: string;
  visionEn?: string;
  statsLearnersValue?: string;
  statsProjectsValue?: string;
  statsExpertsValue?: string;
  footerDescriptionSo?: string;
  footerDescriptionEn?: string;
  copyrightText?: string;
  seoTitle?: string;
  seoDescription?: string;
  enabledPaymentMethods?: PaymentMethod[];
  navShowProjects?: boolean;
  navShowAbout?: boolean;
}

export interface AdminAuthRecord {
  username: string;
  passwordHash: string;
  updatedAt: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  username: string;
  email: string;
  role: AdminRole;
  passwordHash: string;
  active: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface PublicAdminUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: AdminRole;
  active: boolean;
  twoFactorEnabled: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface AuditLogEntry {
  id: string;
  actorUsername: string;
  actorRole: AdminRole;
  action: string;
  targetType: string;
  targetId?: string;
  details: string;
  createdAt: string;
}

export interface CertificateVerifyResult {
  valid: boolean;
  certificateId: string;
  studentName?: string;
  courseTitle?: string;
  issuedAt?: string;
  institution?: string;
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
  transactions?: PaymentTransaction[];
  contactMessages: ContactMessage[];
  siteSettings?: SiteSettings;
  adminAuth?: AdminAuthRecord;
  adminUsers?: AdminUserRecord[];
  auditLogs?: AuditLogEntry[];
}

export interface AdminStorePayload {
  courses: Course[];
  projects: Project[];
  consultants: Consultant[];
  bookings: Booking[];
  enrollments: Enrollment[];
  pdfResources: PdfResource[];
  pdfPurchases: PdfPurchase[];
  transactions: PaymentTransaction[];
  contactMessages: ContactMessage[];
  siteSettings: SiteSettings;
  adminUsers: PublicAdminUser[];
  auditLogs: AuditLogEntry[];
}
