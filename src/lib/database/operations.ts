import { supabase, createAdminClient } from '@/lib/supabase'
import type {
  Skill,
  Project,
  Experience,
  Education,
  Service,
  Testimonial,
  ContactMessage,
  ProjectFilters,
  PaginatedResponse,
  Language,
  ProjectCategory,
  ProjectTag,
} from '@/types/database'

// Generic fetch function with pagination
export async function fetchWithPagination<T>(
  table: string,
  options: {
    page?: number
    pageSize?: number
    filters?: Record<string, any>
    orderBy?: { column: string; ascending?: boolean }
    status?: 'published' | 'draft' | 'all'
  } = {}
): Promise<PaginatedResponse<T>> {
  let query = supabase.from(table).select('*', { count: 'exact' })

  // Apply status filter
  if (options.status && options.status !== 'all') {
    query = query.eq('status', options.status)
  }

  // Apply additional filters
  if (options.filters) {
    Object.entries(options.filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        query = query.eq(key, value)
      }
    })
  }

  // Apply ordering
  if (options.orderBy) {
    query = query.order(options.orderBy.column, {
      ascending: options.orderBy.ascending ?? true,
    })
  } else {
    // Default ordering by order_index
    query = query.order('order_index', { ascending: true })
  }

  // Apply pagination
  const page = options.page ?? 1
  const pageSize = options.pageSize ?? 10
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  query = query.range(from, to)

  const { data, error, count } = await query

  if (error) throw error

  return {
    data: data as T[],
    total: count ?? 0,
    page,
    pageSize,
    totalPages: Math.ceil((count ?? 0) / pageSize),
  }
}

// Skills
export async function getSkills(status: 'published' | 'draft' | 'all' = 'published') {
  const { data, error } = await supabase
    .from('skills')
    .select(`
      *,
      translations:skills_translations(
        *,
        language:languages(*)
      )
    `)
    .eq(status !== 'all' ? 'status' : '', status !== 'all' ? status : undefined)
    .order('order_index', { ascending: true })

  if (error) throw error
  return data
}

export async function getSkill(id: string) {
  const { data, error } = await supabase
    .from('skills')
    .select(`
      *,
      translations:skills_translations(
        *,
        language:languages(*)
      )
    `)
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

// Projects
export async function getProjects(
  status: 'published' | 'draft' | 'all' = 'published',
  filters?: ProjectFilters
) {
  let query = supabase
    .from('projects')
    .select(`
      *,
      translations:projects_translations(
        *,
        language:languages(*)
      ),
      images:project_images(*),
      category:project_categories(*),
      category_translations:project_categories!projects_category_id_fkey(
        translations:project_categories_translations(
          *,
          language:languages(*)
        )
      ),
      tags:project_tags_mapping!inner(
        tag:project_tags(*)
      )
    `)

  if (status !== 'all') {
    query = query.eq('status', status)
  }

  if (filters?.category) {
    query = query.eq('category_id', filters.category)
  }

  if (filters?.featured) {
    query = query.eq('is_featured', true)
  }

  // Add search filter
  if (filters?.search) {
    query = query.textSearch('translations.title', filters.search)
  }

  const { data, error } = await query.order('order_index', { ascending: true })

  if (error) throw error
  return data
}

export async function getProject(id: string) {
  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      translations:projects_translations(
        *,
        language:languages(*)
      ),
      images:project_images(*),
      category:project_categories(*),
      category_translations:project_categories!projects_category_id_fkey(
        translations:project_categories_translations(
          *,
          language:languages(*)
        )
      ),
      tags:project_tags_mapping!inner(
        tag:project_tags(*)
      )
    `)
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

export async function getProjectCategories(status: 'published' | 'draft' | 'all' = 'published') {
  const { data, error } = await supabase
    .from('project_categories')
    .select(`
      *,
      translations:project_categories_translations(
        *,
        language:languages(*)
      )
    `)
    .eq(status !== 'all' ? 'status' : '', status !== 'all' ? status : undefined)
    .order('order_index', { ascending: true })

  if (error) throw error
  return data
}

export async function getProjectTags() {
  const { data, error } = await supabase
    .from('project_tags')
    .select('*')
    .order('name', { ascending: true })

  if (error) throw error
  return data
}

// Experience
export async function getExperience(status: 'published' | 'draft' | 'all' = 'published') {
  const { data, error } = await supabase
    .from('experience')
    .select(`
      *,
      translations:experience_translations(
        *,
        language:languages(*)
      )
    `)
    .eq(status !== 'all' ? 'status' : '', status !== 'all' ? status : undefined)
    .order('start_date', { ascending: false })

  if (error) throw error
  return data
}

// Education
export async function getEducation(status: 'published' | 'draft' | 'all' = 'published') {
  const { data, error } = await supabase
    .from('education')
    .select(`
      *,
      translations:education_translations(
        *,
        language:languages(*)
      )
    `)
    .eq(status !== 'all' ? 'status' : '', status !== 'all' ? status : undefined)
    .order('start_date', { ascending: false })

  if (error) throw error
  return data
}

// Services
export async function getServices(status: 'published' | 'draft' | 'all' = 'published') {
  const { data, error } = await supabase
    .from('services')
    .select(`
      *,
      translations:services_translations(
        *,
        language:languages(*)
      )
    `)
    .eq(status !== 'all' ? 'status' : '', status !== 'all' ? status : undefined)
    .order('order_index', { ascending: true })

  if (error) throw error
  return data
}

// Testimonials
export async function getTestimonials(status: 'published' | 'draft' | 'all' = 'published') {
  const { data, error } = await supabase
    .from('testimonials')
    .select(`
      *,
      translations:testimonials_translations(
        *,
        language:languages(*)
      ),
      project:projects(*)
    `)
    .eq(status !== 'all' ? 'status' : '', status !== 'all' ? status : undefined)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

// Languages
export async function getLanguages() {
  const { data, error } = await supabase
    .from('languages')
    .select('*')
    .eq('is_active', true)
    .order('name', { ascending: true })

  if (error) throw error
  return data
}

export async function getLanguageByCode(code: string) {
  const { data, error } = await supabase
    .from('languages')
    .select('*')
    .eq('code', code)
    .single()

  if (error) throw error
  return data
}

// Contact Messages
export async function getContactMessages(archived = false) {
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .eq('archived', archived)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function createContactMessage(message: Partial<ContactMessage>) {
  const { data, error } = await supabase
    .from('contact_messages')
    .insert([message])
    .select()
    .single()

  if (error) throw error
  return data
}

export async function archiveContactMessage(id: string) {
  const { error } = await supabase
    .from('contact_messages')
    .update({ archived: true })
    .eq('id', id)

  if (error) throw error
}

// Profile
export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data
}

export async function updateProfile(userId: string, updates: Partial<any>) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

// Upload files
export async function uploadFile(file: File, bucket: string, path: string) {
  const supabaseAdmin = createAdminClient()
  
  const { data, error } = await supabaseAdmin
    .storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: true,
    })

  if (error) throw error
  return data
}

export async function getPublicUrl(bucket: string, path: string) {
  const { data } = supabase
    .storage
    .from(bucket)
    .getPublicUrl(path)
  
  return data.publicUrl
}

export async function deleteFile(bucket: string, path: string) {
  const supabaseAdmin = createAdminClient()
  
  const { error } = await supabaseAdmin
    .storage
    .from(bucket)
    .remove([path])

  if (error) throw error
}