import { CartItem } from '../types';

export interface Institute {
  id: string;
  name: string;
  shortName: string;
  logoUrl: string;
  badge?: string;
  accentColor: string;
  description: string;
}

export interface CourseFeature {
  id: string;
  label: string;
  highlight?: boolean;
}

export interface CourseCurriculumModule {
  id: string;
  title: string;
  duration: string;
  lecturesCount: number;
  completedCount: number;
  lectures: {
    id: string;
    title: string;
    duration: string;
    completed: boolean;
    hasNotes: boolean;
  }[];
}

export interface Course {
  id: string;
  instituteId: string;
  title: string;
  shortDescription: string;
  coverImage: string;
  durationValidity: string;
  features: string[]; // e.g. ['Live + Recorded', 'Notes', 'Test Series', '1-on-1 Mentorship']
  currentPrice: number;
  originalPrice: number;
  discountPercentage: number;
  category: 'Foundation' | 'Prelims' | 'Mains' | 'Optional' | 'CSAT' | 'Current Affairs';
  rating: number;
  ratingCount: number;
  enrolledCount: number;
  isPublished: boolean;
  batchStartDate?: string;
  mode?: 'Live Online' | 'Hybrid' | 'Recorded Mastery';
  curriculum?: CourseCurriculumModule[];
}

export interface EnrolledCourse extends Course {
  enrolledAt: string;
  progressPercentage: number;
  completedLectures: number;
  totalLectures: number;
  nextLectureTitle: string;
  expiryDate: string;
  certificateEligible?: boolean;
}

// Initial Pre-seeded Institutes
export const INITIAL_INSTITUTES: Institute[] = [
  {
    id: 'all',
    name: 'All Institutes',
    shortName: 'All',
    logoUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=200&auto=format&fit=crop',
    accentColor: '#3B82F6',
    description: 'Browse all premier UPSC CSE courses across India',
  },
  {
    id: 'notutorr',
    name: 'Notutorr IAS',
    shortName: 'Notutorr',
    logoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=200&auto=format&fit=crop',
    badge: 'Official',
    accentColor: '#2563EB',
    description: 'AI-Integrated personalized learning & masterclasses',
  },
  {
    id: 'vision',
    name: 'Vision IAS',
    shortName: 'Vision',
    logoUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=200&auto=format&fit=crop',
    accentColor: '#D97706',
    description: 'Pioneers of PT-365, Mains-365 & Abhyaas Test Series',
  },
  {
    id: 'forum',
    name: 'Forum IAS',
    shortName: 'Forum',
    logoUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=200&auto=format&fit=crop',
    accentColor: '#059669',
    description: 'Renowned for MGP Mains Guidance Program & AWFG',
  },
  {
    id: 'vajiram',
    name: 'Vajiram & Ravi',
    shortName: 'Vajiram',
    logoUrl: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=200&auto=format&fit=crop',
    accentColor: '#7C3AED',
    description: 'Legendary classroom legacy and standard UPSC references',
  },
  {
    id: 'next',
    name: 'Next IAS',
    shortName: 'Next IAS',
    logoUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=200&auto=format&fit=crop',
    accentColor: '#DC2626',
    description: 'Comprehensive GS Foundation & Made Easy Group pedigree',
  },
  {
    id: 'unacademy',
    name: 'Unacademy',
    shortName: 'Unacademy',
    logoUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=200&auto=format&fit=crop',
    accentColor: '#0284C7',
    description: 'Top Indian educators with live interactive doubts & batches',
  },
];

// Initial pre-seeded Courses
export const INITIAL_COURSES: Course[] = [
  {
    id: 'course-notutorr-foundation',
    instituteId: 'notutorr',
    title: 'UPSC CSE 2027 Complete Foundation (GS + CSAT + Mentorship)',
    shortDescription: 'Integrated 3-tier masterclass covering Prelims GS, CSAT, Mains Papers 1-4, Essay with daily answer evaluation and AI doubt mentor.',
    coverImage: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=800&auto=format&fit=crop',
    durationValidity: '24 Months Validity (Till Mains 2027)',
    features: ['Live + Recorded', 'Notes', 'Test Series', '1-on-1 Mentorship'],
    currentPrice: 28999,
    originalPrice: 48999,
    discountPercentage: 41,
    category: 'Foundation',
    rating: 4.9,
    ratingCount: 1420,
    enrolledCount: 3840,
    isPublished: true,
    batchStartDate: '15 Nov 2026',
    mode: 'Live Online',
    curriculum: [
      {
        id: 'mod-1',
        title: 'Module 1: Indian Polity & Constitutional Framework',
        duration: '45 Hours',
        lecturesCount: 22,
        completedCount: 14,
        lectures: [
          { id: 'l1', title: 'Historical Underpinnings & Preamble Philosophy', duration: '1h 45m', completed: true, hasNotes: true },
          { id: 'l2', title: 'Fundamental Rights: Articles 14 to 18 Deep Dive', duration: '2h 10m', completed: true, hasNotes: true },
          { id: 'l3', title: 'Articles 19, 20 & 21: Puttaswamy Three-Fold Test', duration: '2h 00m', completed: true, hasNotes: true },
          { id: 'l4', title: 'Directive Principles & Fundamental Duties', duration: '1h 30m', completed: false, hasNotes: true },
          { id: 'l5', title: 'Parliamentary System & Center-State Dynamics', duration: '2h 15m', completed: false, hasNotes: true },
        ],
      },
      {
        id: 'mod-2',
        title: 'Module 2: Modern Indian History & Freedom Struggle',
        duration: '38 Hours',
        lecturesCount: 18,
        completedCount: 6,
        lectures: [
          { id: 'l6', title: 'Decline of Mughals & Rise of Regional States', duration: '1h 50m', completed: true, hasNotes: true },
          { id: 'l7', title: 'British Expansion Policies (Subsidiary Alliance & Doctrine of Lapse)', duration: '2h 05m', completed: true, hasNotes: true },
          { id: 'l8', title: 'Tribal & Peasant Uprisings (1757-1857)', duration: '1h 40m', completed: false, hasNotes: true },
        ],
      },
      {
        id: 'mod-3',
        title: 'Module 3: Physical & Human Geography of India',
        duration: '40 Hours',
        lecturesCount: 20,
        completedCount: 0,
        lectures: [
          { id: 'l9', title: 'Geomorphology: Plate Tectonics & Indian Plate Movement', duration: '2h 00m', completed: false, hasNotes: true },
          { id: 'l10', title: 'Indian Monsoons Mechanism & El Niño Teleconnections', duration: '2h 15m', completed: false, hasNotes: true },
        ],
      },
    ],
  },
  {
    id: 'course-vision-gs',
    instituteId: 'vision',
    title: 'Vision IAS GS Foundation Course 2027 (Live-Online Cohort)',
    shortDescription: 'Comprehensive coverage of General Studies for UPSC CSE with specialized PT-365, Mains-365 value addition, and All India Test Series.',
    coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=800&auto=format&fit=crop',
    durationValidity: '18 Months Validity',
    features: ['Live + Recorded', 'Notes', 'Test Series'],
    currentPrice: 42000,
    originalPrice: 65000,
    discountPercentage: 35,
    category: 'Foundation',
    rating: 4.8,
    ratingCount: 3120,
    enrolledCount: 7600,
    isPublished: true,
    batchStartDate: '20 Nov 2026',
    mode: 'Live Online',
  },
  {
    id: 'course-forum-mgp',
    instituteId: 'forum',
    title: 'MGP 2027: Mains Guidance Program (Sectional + Full Length)',
    shortDescription: 'India’s most trusted Mains answer writing initiative with 3-tier evaluation, model answers, mentor feedback sessions, and quality enrichment.',
    coverImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=800&auto=format&fit=crop',
    durationValidity: 'Till Mains 2027 Examination',
    features: ['Notes', 'Test Series', '1-on-1 Mentorship'],
    currentPrice: 19500,
    originalPrice: 28000,
    discountPercentage: 30,
    category: 'Mains',
    rating: 4.9,
    ratingCount: 2450,
    enrolledCount: 5120,
    isPublished: true,
    batchStartDate: '01 Dec 2026',
    mode: 'Hybrid',
  },
  {
    id: 'course-vajiram-gs',
    instituteId: 'vajiram',
    title: 'Vajiram & Ravi GS Comprehensive Pre-cum-Mains 2027',
    shortDescription: 'Legacy pedagogy delivered by Old Rajinder Nagar faculty with complete yellow books material, current affairs dossiers, and postal tests.',
    coverImage: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=800&auto=format&fit=crop',
    durationValidity: '15 Months Validity',
    features: ['Live + Recorded', 'Notes', 'Test Series'],
    currentPrice: 48000,
    originalPrice: 75000,
    discountPercentage: 36,
    category: 'Foundation',
    rating: 4.7,
    ratingCount: 1890,
    enrolledCount: 6200,
    isPublished: true,
    batchStartDate: '25 Nov 2026',
    mode: 'Live Online',
  },
  {
    id: 'course-next-geography',
    instituteId: 'next',
    title: 'Next IAS Geography Optional Comprehensive Batch (Paper 1 & 2)',
    shortDescription: 'Complete physical, human, and Indian geography optional syllabus with map-pointing workshops, PYQ models, and diagnostic test series.',
    coverImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop',
    durationValidity: '12 Months Validity',
    features: ['Live + Recorded', 'Notes', 'Test Series'],
    currentPrice: 24500,
    originalPrice: 38000,
    discountPercentage: 35,
    category: 'Optional',
    rating: 4.8,
    ratingCount: 980,
    enrolledCount: 2150,
    isPublished: true,
    batchStartDate: '05 Dec 2026',
    mode: 'Recorded Mastery',
  },
  {
    id: 'course-unacademy-combo',
    instituteId: 'unacademy',
    title: 'Unacademy Iconic UPSC CSE 2027 (GS + CSAT + Optional Combo)',
    shortDescription: 'Unlimited access to all top educators, physical books delivered home, 1:1 live mentorship, daily doubt solving, and mock interviews.',
    coverImage: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=800&auto=format&fit=crop',
    durationValidity: '24 Months Unlimited Access',
    features: ['Live + Recorded', 'Notes', 'Test Series', '1-on-1 Mentorship'],
    currentPrice: 56999,
    originalPrice: 94999,
    discountPercentage: 40,
    category: 'Foundation',
    rating: 4.6,
    ratingCount: 4200,
    enrolledCount: 12400,
    isPublished: true,
    batchStartDate: 'Flexible Batch Starts',
    mode: 'Live Online',
  },
  {
    id: 'course-notutorr-csat',
    instituteId: 'notutorr',
    title: 'CSAT Quant, Reasoning & Reading Comprehension Decoded 2027',
    shortDescription: 'Zero-fear CSAT program designed specifically for non-math backgrounds. Master 50 high-probability scoring themes with shortcuts and 20 mocks.',
    coverImage: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=800&auto=format&fit=crop',
    durationValidity: '12 Months Validity',
    features: ['Live + Recorded', 'Notes', 'Test Series'],
    currentPrice: 5999,
    originalPrice: 12999,
    discountPercentage: 53,
    category: 'CSAT',
    rating: 4.9,
    ratingCount: 890,
    enrolledCount: 3410,
    isPublished: true,
    batchStartDate: '10 Nov 2026',
    mode: 'Recorded Mastery',
  },
  {
    id: 'course-forum-current',
    instituteId: 'forum',
    title: 'Current Affairs for Prelims & Mains (CA + PIB + Yojana 2026-27)',
    shortDescription: 'Weekly 4-hour high-yield analysis linking dynamic news events directly to UPSC static syllabus codes, government committees, and diagrams.',
    coverImage: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=800&auto=format&fit=crop',
    durationValidity: '14 Months Validity',
    features: ['Live + Recorded', 'Notes'],
    currentPrice: 8499,
    originalPrice: 14000,
    discountPercentage: 39,
    category: 'Current Affairs',
    rating: 4.8,
    ratingCount: 1720,
    enrolledCount: 4900,
    isPublished: true,
    batchStartDate: 'Every Saturday',
    mode: 'Live Online',
  },
];

// Seed initial enrolled courses (e.g. 1 enrolled course by default so the user has immediate interactive experience, and can also enroll more or test empty states)
export const INITIAL_ENROLLED_COURSES: EnrolledCourse[] = [
  {
    ...INITIAL_COURSES[0],
    enrolledAt: '2026-10-15',
    progressPercentage: 38,
    completedLectures: 20,
    totalLectures: 60,
    nextLectureTitle: 'Directive Principles & Fundamental Duties (Article 36-51A)',
    expiryDate: '31 Oct 2028',
    certificateEligible: true,
  },
];

const LOCAL_STORAGE_COURSES_KEY = 'notutorr_courses_catalog_v2';
const LOCAL_STORAGE_INSTITUTES_KEY = 'notutorr_institutes_catalog_v2';
const LOCAL_STORAGE_ENROLLED_KEY = 'notutorr_enrolled_courses_v2';

export const courseService = {
  getInstitutes(): Institute[] {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_INSTITUTES_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading institutes:', e);
    }
    return INITIAL_INSTITUTES;
  },

  saveInstitutes(institutes: Institute[]): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_INSTITUTES_KEY, JSON.stringify(institutes));
      window.dispatchEvent(new Event('notutorr_institutes_updated'));
    } catch (e) {
      console.error('Error saving institutes:', e);
    }
  },

  getCourses(): Course[] {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_COURSES_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading courses:', e);
    }
    return INITIAL_COURSES;
  },

  saveCourses(courses: Course[]): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_COURSES_KEY, JSON.stringify(courses));
      window.dispatchEvent(new Event('notutorr_courses_updated'));
    } catch (e) {
      console.error('Error saving courses:', e);
    }
  },

  getEnrolledCourses(): EnrolledCourse[] {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_ENROLLED_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading enrolled courses:', e);
    }
    return INITIAL_ENROLLED_COURSES;
  },

  saveEnrolledCourses(enrolled: EnrolledCourse[]): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_ENROLLED_KEY, JSON.stringify(enrolled));
      window.dispatchEvent(new Event('notutorr_enrolled_updated'));
    } catch (e) {
      console.error('Error saving enrolled courses:', e);
    }
  },

  isEnrolled(courseId: string): boolean {
    const enrolled = this.getEnrolledCourses();
    return enrolled.some((c) => c.id === courseId);
  },

  enrollCourse(courseId: string): EnrolledCourse | null {
    const allCourses = this.getCourses();
    const course = allCourses.find((c) => c.id === courseId);
    if (!course) return null;

    const enrolled = this.getEnrolledCourses();
    const existing = enrolled.find((c) => c.id === courseId);
    if (existing) return existing;

    const newEnrolled: EnrolledCourse = {
      ...course,
      enrolledAt: new Date().toISOString().split('T')[0],
      progressPercentage: 0,
      completedLectures: 0,
      totalLectures: course.curriculum ? course.curriculum.reduce((acc, m) => acc + m.lecturesCount, 0) : 45,
      nextLectureTitle: 'Orientation & Syllabus Blueprint for UPSC CSE',
      expiryDate: '31 Dec 2027',
      certificateEligible: true,
    };

    const updated = [newEnrolled, ...enrolled];
    this.saveEnrolledCourses(updated);
    return newEnrolled;
  },

  enrollMultipleCourses(courseIds: string[]): void {
    courseIds.forEach((id) => this.enrollCourse(id));
  },

  unenrollCourse(courseId: string): void {
    const enrolled = this.getEnrolledCourses().filter((c) => c.id !== courseId);
    this.saveEnrolledCourses(enrolled);
  },

  updateEnrolledProgress(courseId: string, completedLectures: number): void {
    const enrolled = this.getEnrolledCourses();
    const updated = enrolled.map((c) => {
      if (c.id === courseId) {
        const total = c.totalLectures || 45;
        const progress = Math.min(100, Math.round((completedLectures / total) * 100));
        return {
          ...c,
          completedLectures,
          progressPercentage: progress,
        };
      }
      return c;
    });
    this.saveEnrolledCourses(updated);
  },

  toCartItem(course: Course): CartItem {
    return {
      id: `cart-${course.id}`,
      courseId: course.id,
      title: course.title,
      category: course.category,
      instructor: course.features.join(' • '),
      price: course.currentPrice,
      originalPrice: course.originalPrice,
      thumbnail: course.coverImage,
    };
  },

  resetAllToDefault(): void {
    localStorage.removeItem(LOCAL_STORAGE_COURSES_KEY);
    localStorage.removeItem(LOCAL_STORAGE_INSTITUTES_KEY);
    localStorage.removeItem(LOCAL_STORAGE_ENROLLED_KEY);
    window.dispatchEvent(new Event('notutorr_courses_updated'));
    window.dispatchEvent(new Event('notutorr_institutes_updated'));
    window.dispatchEvent(new Event('notutorr_enrolled_updated'));
  },
};
