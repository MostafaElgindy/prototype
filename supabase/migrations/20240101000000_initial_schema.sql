-- ============================================
-- INITIAL SCHEMA SETUP
-- Portfolio Platform Database
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================
-- LANGUAGES TABLE
-- ============================================
CREATE TABLE public.languages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(10) UNIQUE NOT NULL, -- 'en', 'ar'
  name VARCHAR(100) NOT NULL,
  native_name VARCHAR(100) NOT NULL,
  direction VARCHAR(5) NOT NULL DEFAULT 'ltr', -- 'ltr' or 'rtl'
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_languages_code ON public.languages(code);
CREATE INDEX idx_languages_active ON public.languages(is_active);

-- Insert default languages
INSERT INTO public.languages (code, name, native_name, direction) VALUES
  ('en', 'English', 'English', 'ltr'),
  ('ar', 'Arabic', 'العربية', 'rtl')
ON CONFLICT (code) DO NOTHING;

-- ============================================
-- PROFILES TABLE (Admin User)
-- ============================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  bio_en TEXT,
  bio_ar TEXT,
  role VARCHAR(50) DEFAULT 'admin',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_email ON public.profiles(email);
CREATE INDEX idx_profiles_active ON public.profiles(is_active);

-- Handle user profile creation from auth
CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Admin'),
    'admin'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user_profile();

-- ============================================
-- SKILLS TABLES
-- ============================================
CREATE TABLE public.skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  icon VARCHAR(50),
  color VARCHAR(20),
  order_index INTEGER DEFAULT 999,
  level INTEGER DEFAULT 80, -- Percentage 0-100
  status VARCHAR(20) DEFAULT 'draft', -- 'draft', 'published'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.skills_translations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES public.languages(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  UNIQUE(skill_id, language_id)
);

CREATE INDEX idx_skills_status ON public.skills(status);
CREATE INDEX idx_skills_order ON public.skills(order_index);
CREATE INDEX idx_skills_translations_skill ON public.skills_translations(skill_id);
CREATE INDEX idx_skills_translations_language ON public.skills_translations(language_id);

-- ============================================
-- PROJECTS TABLES
-- ============================================
CREATE TABLE public.project_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug VARCHAR(100) UNIQUE NOT NULL,
  color VARCHAR(20),
  order_index INTEGER DEFAULT 999,
  status VARCHAR(20) DEFAULT 'published',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.project_categories_translations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID NOT NULL REFERENCES public.project_categories(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES public.languages(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  UNIQUE(category_id, language_id)
);

CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES public.project_categories(id) ON DELETE SET NULL,
  featured_image_url TEXT,
  website_url TEXT,
  github_url TEXT,
  video_url TEXT,
  demo_url TEXT,
  start_date DATE,
  end_date DATE,
  is_featured BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 999,
  status VARCHAR(20) DEFAULT 'draft', -- 'draft', 'published'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.projects_translations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES public.languages(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  subtitle VARCHAR(500),
  description TEXT NOT NULL,
  features TEXT[], -- Array of feature strings
  technologies TEXT[], -- Array of technology names
  UNIQUE(project_id, language_id)
);

CREATE TABLE public.project_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text_en VARCHAR(255),
  alt_text_ar VARCHAR(255),
  order_index INTEGER DEFAULT 999,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.project_tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL
);

CREATE TABLE public.project_tags_mapping (
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.project_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, tag_id)
);

CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_projects_category ON public.projects(category_id);
CREATE INDEX idx_projects_order ON public.projects(order_index);
CREATE INDEX idx_project_categories_status ON public.project_categories(status);
CREATE INDEX idx_project_images_project ON public.project_images(project_id);
CREATE INDEX idx_projects_translations_project ON public.projects_translations(project_id);
CREATE INDEX idx_projects_translations_language ON public.projects_translations(language_id);

-- ============================================
-- EXPERIENCE TABLES
-- ============================================
CREATE TABLE public.experience (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name VARCHAR(255) NOT NULL,
  company_website TEXT,
  company_logo_url TEXT,
  location_en VARCHAR(255),
  location_ar VARCHAR(255),
  employment_type VARCHAR(50), -- 'full-time', 'part-time', 'contract', 'freelance'
  is_current BOOLEAN DEFAULT false,
  start_date DATE NOT NULL,
  end_date DATE,
  order_index INTEGER DEFAULT 999,
  status VARCHAR(20) DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.experience_translations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  experience_id UUID NOT NULL REFERENCES public.experience(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES public.languages(id) ON DELETE CASCADE,
  position VARCHAR(255) NOT NULL,
  department VARCHAR(255),
  description TEXT,
  responsibilities TEXT[],
  achievements TEXT[],
  UNIQUE(experience_id, language_id)
);

CREATE INDEX idx_experience_status ON public.experience(status);
CREATE INDEX idx_experience_order ON public.experience(order_index);
CREATE INDEX idx_experience_translations_exp ON public.experience_translations(experience_id);
CREATE INDEX idx_experience_translations_lang ON public.experience_translations(language_id);

-- ============================================
-- EDUCATION TABLES
-- ============================================
CREATE TABLE public.education (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  institution_name VARCHAR(255) NOT NULL,
  institution_website TEXT,
  institution_logo_url TEXT,
  location_en VARCHAR(255),
  location_ar VARCHAR(255),
  degree_type VARCHAR(100), -- 'bachelor', 'master', 'phd', 'certificate'
  field_of_study VARCHAR(255),
  grade VARCHAR(50),
  start_date DATE NOT NULL,
  end_date DATE,
  is_current BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 999,
  status VARCHAR(20) DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.education_translations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  education_id UUID NOT NULL REFERENCES public.education(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES public.languages(id) ON DELETE CASCADE,
  degree_name VARCHAR(255) NOT NULL,
  description TEXT,
  achievements TEXT[],
  UNIQUE(education_id, language_id)
);

CREATE INDEX idx_education_status ON public.education(status);
CREATE INDEX idx_education_order ON public.education(order_index);
CREATE INDEX idx_education_translations_edu ON public.education_translations(education_id);
CREATE INDEX idx_education_translations_lang ON public.education_translations(language_id);

-- ============================================
-- SERVICES TABLES
-- ============================================
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  icon VARCHAR(50),
  color VARCHAR(20),
  price VARCHAR(100),
  duration VARCHAR(100),
  order_index INTEGER DEFAULT 999,
  status VARCHAR(20) DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.services_translations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES public.languages(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  subtitle VARCHAR(500),
  description TEXT NOT NULL,
  features TEXT[],
  UNIQUE(service_id, language_id)
);

CREATE INDEX idx_services_status ON public.services(status);
CREATE INDEX idx_services_order ON public.services(order_index);
CREATE INDEX idx_services_translations_service ON public.services_translations(service_id);
CREATE INDEX idx_services_translations_language ON public.services_translations(language_id);

-- ============================================
-- TESTIMONIALS TABLES
-- ============================================
CREATE TABLE public.testimonials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_name VARCHAR(255) NOT NULL,
  client_company VARCHAR(255),
  client_position VARCHAR(255),
  client_image_url TEXT,
  client_website TEXT,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  is_featured BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 999,
  status VARCHAR(20) DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.testimonials_translations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  testimonial_id UUID NOT NULL REFERENCES public.testimonials(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES public.languages(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  UNIQUE(testimonial_id, language_id)
);

CREATE INDEX idx_testimonials_status ON public.testimonials(status);
CREATE INDEX idx_testimonials_order ON public.testimonials(order_index);
CREATE INDEX idx_testimonials_translations_test ON public.testimonials_translations(testimonial_id);
CREATE INDEX idx_testimonials_translations_lang ON public.testimonials_translations(language_id);

-- ============================================
-- CONTACT MESSAGES TABLE
-- ============================================
CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  subject VARCHAR(500),
  message TEXT NOT NULL,
  ip_address INET,
  user_agent TEXT,
  archived BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_contact_messages_email ON public.contact_messages(email);
CREATE INDEX idx_contact_messages_created ON public.contact_messages(created_at DESC);
CREATE INDEX idx_contact_messages_archived ON public.contact_messages(archived);

-- ============================================
-- UPDATED_AT TRIGGERS
-- ============================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers to all relevant tables
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_skills_updated_at BEFORE UPDATE ON public.skills
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_experience_updated_at BEFORE UPDATE ON public.experience
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_education_updated_at BEFORE UPDATE ON public.education
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_testimonials_updated_at BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();