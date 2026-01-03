import { Database as DB } from '@/lib/supabase-types'

export type Database = DB

// Base types
export type Tables<T extends keyof DB['public']['Tables']> = DB['public']['Tables'][T]['Row']
export type Enums<T extends keyof DB['public']['Enums']> = DB['public']['Enums'][T]

// Entity types
export interface Language extends Tables<'languages'> {}
export interface Profile extends Tables<'profiles'> {}
export interface Skill extends Tables<'skills'> {}
export interface SkillTranslation extends Tables<'skills_translations'> {}
export interface Project extends Tables<'projects'> {}
export interface ProjectTranslation extends Tables<'projects_translations'> {}
export interface ProjectCategory extends Tables<'project_categories'> {}
export interface ProjectCategoryTranslation extends Tables<'project_categories_translations'> {}
export interface ProjectImage extends Tables<'project_images'> {}
export interface ProjectTag extends Tables<'project_tags'> {}
export interface Experience extends Tables<'experience'> {}
export interface ExperienceTranslation extends Tables<'experience_translations'> {}
export interface Education extends Tables<'education'> {}
export interface EducationTranslation extends Tables<'education_translations'> {}
export interface Service extends Tables<'services'> {}
export interface ServiceTranslation extends Tables<'services_translations'> {}
export interface Testimonial extends Tables<'testimonials'> {}
export interface TestimonialTranslation extends Tables<'testimonials_translations'> {}
export interface ContactMessage extends Tables<'contact_messages'> {}

// Composite types with translations
export interface SkillWithTranslations extends Skill {
  translations: SkillTranslation[]
}

export interface ProjectWithTranslations extends Project {
  translations: ProjectTranslation[]
  images: ProjectImage[]
  category: ProjectCategory | null
  category_translations: ProjectCategoryTranslation[]
  tags: ProjectTag[]
}

export interface ExperienceWithTranslations extends Experience {
  translations: ExperienceTranslation[]
}

export interface EducationWithTranslations extends Education {
  translations: EducationTranslation[]
}

export interface ServiceWithTranslations extends Service {
  translations: ServiceTranslation[]
}

export interface TestimonialWithTranslations extends Testimonial {
  translations: TestimonialTranslation[]
  project: Project | null
}

// Form types
export interface SkillFormData {
  icon: string
  color: string
  level: number
  translations: {
    [key: string]: {
      name: string
      description: string
    }
  }
  status: 'draft' | 'published'
}

export interface ProjectFormData {
  category_id: string | null
  featured_image_url: string
  website_url: string
  github_url: string
  demo_url: string
  video_url: string
  start_date: string
  end_date: string
  is_featured: boolean
  tags: string[]
  images: { url: string; alt_text_en: string; alt_text_ar: string }[]
  translations: {
    [key: string]: {
      title: string
      slug: string
      subtitle: string
      description: string
      features: string[]
      technologies: string[]
    }
  }
  status: 'draft' | 'published'
}

export interface ExperienceFormData {
  company_name: string
  company_website: string
  company_logo_url: string
  location_en: string
  location_ar: string
  employment_type: string
  is_current: boolean
  start_date: string
  end_date: string
  translations: {
    [key: string]: {
      position: string
      department: string
      description: string
      responsibilities: string[]
      achievements: string[]
    }
  }
  status: 'draft' | 'published'
}

export interface EducationFormData {
  institution_name: string
  institution_website: string
  institution_logo_url: string
  location_en: string
  location_ar: string
  degree_type: string
  field_of_study: string
  grade: string
  start_date: string
  end_date: string
  is_current: boolean
  translations: {
    [key: string]: {
      degree_name: string
      description: string
      achievements: string[]
    }
  }
  status: 'draft' | 'published'
}

export interface ServiceFormData {
  icon: string
  color: string
  price: string
  duration: string
  translations: {
    [key: string]: {
      title: string
      slug: string
      subtitle: string
      description: string
      features: string[]
    }
  }
  status: 'draft' | 'published'
}

export interface TestimonialFormData {
  client_name: string
  client_company: string
  client_position: string
  client_image_url: string
  client_website: string
  project_id: string | null
  rating: number
  is_featured: boolean
  translations: {
    [key: string]: {
      content: string
    }
  }
  status: 'draft' | 'published'
}

export interface ContactFormData {
  name: string
  email: string
  phone: string
  subject: string
  message: string
}

// Filter types
export interface ProjectFilters {
  category?: string
  tags?: string[]
  featured?: boolean
  search?: string
}

// Response types
export interface ApiResponse<T> {
  data: T | null
  error: Error | null
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

// Utility types
export type Status = 'draft' | 'published'
export type EmploymentType = 'full-time' | 'part-time' | 'contract' | 'freelance'
export type DegreeType = 'bachelor' | 'master' | 'phd' | 'certificate' | 'diploma'

// Language context type
export interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  direction: 'ltr' | 'rtl'
  t: (key: string, values?: Record<string, any>) => string
}