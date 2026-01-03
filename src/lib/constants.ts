export const SITE_CONFIG = {
  name: 'Portfolio Platform',
  description: 'Modern portfolio platform built with Next.js and Supabase',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  author: {
    name: 'Portfolio Admin',
    email: process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'admin@example.com',
  },
  social: {
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    twitter: 'https://twitter.com',
  },
  languages: [
    { code: 'en', name: 'English', direction: 'ltr' },
    { code: 'ar', name: 'العربية', direction: 'rtl' },
  ],
  navigation: [
    { key: 'hero', label: { en: 'Home', ar: 'الرئيسية' } },
    { key: 'about', label: { en: 'About', ar: 'عني' } },
    { key: 'skills', label: { en: 'Skills', ar: 'المهارات' } },
    { key: 'projects', label: { en: 'Projects', ar: 'المشاريع' } },
    { key: 'experience', label: { en: 'Experience', ar: 'الخبرة' } },
    { key: 'contact', label: { en: 'Contact', ar: 'اتصال' } },
  ],
}

export const STORAGE_BUCKETS = {
  AVATARS: 'avatars',
  PROJECT_IMAGES: 'project-images',
} as const

export const SUPABASE_MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

export const STATUSES = ['draft', 'published', 'archived'] as const

export const COUNTRY_CODES = [
  { code: 'US', name: 'United States' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'EG', name: 'Egypt' },
  { code: 'JO', name: 'Jordan' },
  { code: 'KW', name: 'Kuwait' },
  { code: 'BH', name: 'Bahrain' },
  { code: 'QA', name: 'Qatar' },
  { code: 'OM', name: 'Oman' },
] as const

export const EMPLOYMENT_TYPES = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'freelance', label: 'Freelance' },
]

export const DEGREE_TYPES = [
  { value: 'bachelor', label: "Bachelor's Degree" },
  { value: 'master', label: "Master's Degree" },
  { value: 'phd', label: 'Ph.D.' },
  { value: 'certificate', label: 'Certificate' },
  { value: 'diploma', label: 'Diploma' },
]

export const SORT_OPTIONS = [
  { value: 'order_index', label: 'Manual Order' },
  { value: 'created_at_desc', label: 'Newest First' },
  { value: 'created_at_asc', label: 'Oldest First' },
  { value: 'title_asc', label: 'Title A-Z' },
  { value: 'title_desc', label: 'Title Z-A' },
]