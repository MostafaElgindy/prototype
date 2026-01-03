'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLanguage } from '@/hooks/use-language'
import { getTestimonials, createTestimonial, updateTestimonial, deleteTestimonial } from '@/lib/database/operations'
import { TestimonialWithTranslations } from '@/types/database'
import { Plus, Edit, Trash2, Star } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { DataTable } from '@/components/admin/data-table'
import { toast } from '@/hooks/use-toast'
import { useRequireAdmin } from '@/hooks/use-admin'
import { Textarea } from '@/components/ui/textarea'

export default function AdminTestimonialsPage() {
  const router = useRouter()
  const { t, language } = useLanguage()
  const queryClient = useQueryClient()
  const { isAdmin, loading } = useRequireAdmin()
  
  const [selectedTestimonial, setSelectedTestimonial] = useState<TestimonialWithTranslations | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  const { data: testimonials, isLoading } = useQuery<TestimonialWithTranslations[]>({
    queryKey: ['admin-testimonials'],
    queryFn: () => getTestimonials('all'),
  })

  const createMutation = useMutation({
    mutationFn: createTestimonial,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-testimonials'] })
      toast({
        title: t('success'),
        description: t('item_created'),
        variant: 'success',
      })
      setIsFormOpen(false)
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to create testimonial',
        variant: 'destructive',
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateTestimonial(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-testimonials'] })
      toast({
        title: t('success'),
        description: t('item_updated'),
        variant: 'success',
      })
      setIsFormOpen(false)
      setSelectedTestimonial(null)
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to update testimonial',
        variant: 'destructive',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteTestimonial,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-testimonials'] })
      toast({
        title: t('success'),
        description: t('item_deleted'),
        variant: 'success',
      })
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to delete testimonial',
        variant: 'destructive',
      })
    },
  })

  const handleCreate = () => {
    setSelectedTestimonial(null)
    setIsFormOpen(true)
  }

  const handleEdit = (testimonial: TestimonialWithTranslations) => {
    setSelectedTestimonial(testimonial)
    setIsFormOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm(t('delete_confirm'))) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (formData: any) => {
    if (selectedTestimonial) {
      updateMutation.mutate({ id: selectedTestimonial.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('testimonials')}</h1>
          <p className="text-muted-foreground">Manage client testimonials</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Testimonial
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">{t('loading')}</p>
        </div>
      ) : (
        <DataTable
          data={testimonials || []}
          columns={[
            { 
              key: 'client', 
              label: 'Client', 
              sortable: true,
              render: (testimonial: TestimonialWithTranslations) => (
                <div className="flex items-center gap-2">
                  <div className="bg-muted rounded-md p-1 text-xs">
                    {testimonial.client_name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <span className="font-medium block">{testimonial.client_name}</span>
                    <span className="text-sm text-muted-foreground">
                      {testimonial.client_position}
                    </span>
                  </div>
                </div>
              )
            },
            { 
              key: 'company', 
              label: 'Company', 
              sortable: true,
              render: (testimonial: TestimonialWithTranslations) => (
                <span className="text-muted-foreground">
                  {testimonial.client_company}
                </span>
              )
            },
            { 
              key: 'rating', 
              label: 'Rating', 
              sortable: true,
              render: (testimonial: TestimonialWithTranslations) => (
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < testimonial.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted'
                      }`}
                    />
                  ))}
                </div>
              )
            },
            { key: 'status', label: 'Status', sortable: true },
            { key: 'actions', label: 'Actions' },
          ]}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      <AnimatePresence>
        {isFormOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setIsFormOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-card rounded-lg p-6 max-w-3xl w-full mx-4 max-h-screen overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <TestimonialForm
                testimonial={selectedTestimonial}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setIsFormOpen(false)
                  setSelectedTestimonial(null)
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

interface TestimonialFormProps {
  testimonial: TestimonialWithTranslations | null
  onSubmit: (data: any) => void
  onCancel: () => void
}

function TestimonialForm({ testimonial, onSubmit, onCancel }: TestimonialFormProps) {
  const { t, language } = useLanguage()
  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => getProjects('published'),
  })

  const [formData, setFormData] = useState({
    client_name: '',
    client_company: '',
    client_position: '',
    client_image_url: '',
    rating: 5,
    content: '',
    project_id: '',
    status: 'draft' as const,
    is_featured: false,
  })

  useEffect(() => {
    if (testimonial) {
      setFormData({
        client_name: testimonial.client_name,
        client_company: testimonial.client_company || '',
        client_position: testimonial.client_position || '',
        client_image_url: testimonial.client_image_url || '',
        rating: testimonial.rating || 5,
        content: testimonial.translations.find(t => t.language.code === language?.code)?.content || '',
        project_id: testimonial.project_id || '',
        status: testimonial.status,
        is_featured: testimonial.is_featured,
      })
    }
  }, [testimonial, language])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold">
          {testimonial ? 'Edit Testimonial' : 'Add Testimonial'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {testimonial ? 'Update testimonial details' : 'Add a new client testimonial'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="client_name">Client Name *</Label>
            <Input
              id="client_name"
              value={formData.client_name}
              onChange={(e) => handleChange('client_name', e.target.value)}
              placeholder="Client full name"
              required
            />
          </div>

          <div>
            <Label htmlFor="client_company">Company</Label>
            <Input
              id="client_company"
              value={formData.client_company}
              onChange={(e) => handleChange('client_company', e.target.value)}
              placeholder="Company name"
            />
          </div>

          <div>
            <Label htmlFor="client_position">Position</Label>
            <Input
              id="client_position"
              value={formData.client_position}
              onChange={(e) => handleChange('client_position', e.target.value)}
              placeholder="Job title"
            />
          </div>

          <div>
            <Label htmlFor="client_image_url">Client Photo URL</Label>
            <Input
              id="client_image_url"
              type="url"
              value={formData.client_image_url}
              onChange={(e) => handleChange('client_image_url', e.target.value)}
              placeholder="https://example.com/photo.jpg"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="rating">Rating *</Label>
            <select
              id="rating"
              value={formData.rating}
              onChange={(e) => handleChange('rating', parseInt(e.target.value))}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              required
            >
              {[5, 4, 3, 2, 1].map(rating => (
                <option key={rating} value={rating}>
                  {rating} {rating === 1 ? 'Star' : 'Stars'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="project_id">Related Project (Optional)</Label>
            <select
              id="project_id"
              value={formData.project_id}
              onChange={(e) => handleChange('project_id', e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">None</option>
              {projects?.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.translations.find(t => t.language.code === language?.code)?.title || project.id}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <input
              id="is_featured"
              type="checkbox"
              checked={formData.is_featured}
              onChange={(e) => handleChange('is_featured', e.target.checked)}
              className="rounded border-input"
            />
            <Label htmlFor="is_featured">Featured testimonial</Label>
          </div>

          <div>
            <Label htmlFor="status">Status *</Label>
            <select
              id="status"
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              required
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="content">Testimonial Content *</Label>
        <Textarea
          id="content"
          value={formData.content}
          onChange={(e) => handleChange('content', e.target.value)}
          placeholder="Write the testimonial content here..."
          rows={6}
          required
        />
      </div>

      <div className="flex justify-end space-x-4 pt-6 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {testimonial ? 'Update Testimonial' : 'Create Testimonial'}
        </Button>
      </div>
    </form>
  )
}