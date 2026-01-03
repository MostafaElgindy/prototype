'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLanguage } from '@/hooks/use-language'
import { getExperience, createExperience, updateExperience, deleteExperience } from '@/lib/database/operations'
import { ExperienceWithTranslations } from '@/types/database'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { DataTable } from '@/components/admin/data-table'
import { toast } from '@/hooks/use-toast'
import { useRequireAdmin } from '@/hooks/use-admin'
import { formatDateRange } from '@/lib/utils'

export default function AdminExperiencePage() {
  const router = useRouter()
  const { t, language } = useLanguage()
  const queryClient = useQueryClient()
  const { isAdmin, loading } = useRequireAdmin()
  
  const [selectedExperience, setSelectedExperience] = useState<ExperienceWithTranslations | null>(null)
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

  const { data: experience, isLoading } = useQuery<ExperienceWithTranslations[]>({
    queryKey: ['admin-experience'],
    queryFn: () => getExperience('all'),
  })

  const createMutation = useMutation({
    mutationFn: createExperience,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-experience'] })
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
        description: 'Failed to create experience',
        variant: 'destructive',
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateExperience(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-experience'] })
      toast({
        title: t('success'),
        description: t('item_updated'),
        variant: 'success',
      })
      setIsFormOpen(false)
      setSelectedExperience(null)
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to update experience',
        variant: 'destructive',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteExperience,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-experience'] })
      toast({
        title: t('success'),
        description: t('item_deleted'),
        variant: 'success',
      })
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to delete experience',
        variant: 'destructive',
      })
    },
  })

  const handleCreate = () => {
    setSelectedExperience(null)
    setIsFormOpen(true)
  }

  const handleEdit = (exp: ExperienceWithTranslations) => {
    setSelectedExperience(exp)
    setIsFormOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm(t('delete_confirm'))) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (formData: any) => {
    if (selectedExperience) {
      updateMutation.mutate({ id: selectedExperience.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('experience_title')}</h1>
          <p className="text-muted-foreground">Manage work experience entries</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Experience
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">{t('loading')}</p>
        </div>
      ) : (
        <DataTable
          data={experience || []}
          columns={[
            { 
              key: 'company', 
              label: 'Company', 
              sortable: true,
              render: (exp: ExperienceWithTranslations) => (
                <div className="flex items-center gap-2">
                  <div className="bg-muted rounded-md p-1 text-xs">
                    {exp.company_name.substring(0, 2).toUpperCase()}
                  </div>
                  <span className="font-medium">{exp.company_name}</span>
                </div>
              )
            },
            { 
              key: 'position', 
              label: 'Position', 
              sortable: true,
              render: (exp: ExperienceWithTranslations) => {
                const translation = exp.translations.find(t => t.language.code === language?.code)
                return translation?.position || 'N/A'
              }
            },
            { 
              key: 'duration', 
              label: 'Duration', 
              sortable: true,
              render: (exp: ExperienceWithTranslations) => formatDateRange(
                exp.start_date, 
                exp.end_date, 
                language?.code || 'en', 
                exp.is_current
              )
            },
            { key: 'employment_type', label: 'Type', sortable: true },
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
              className="bg-card rounded-lg p-6 max-w-4xl w-full mx-4 max-h-screen overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <ExperienceForm
                experience={selectedExperience}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setIsFormOpen(false)
                  setSelectedExperience(null)
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

interface ExperienceFormProps {
  experience: ExperienceWithTranslations | null
  onSubmit: (data: any) => void
  onCancel: () => void
}

function ExperienceForm({ experience, onSubmit, onCancel }: ExperienceFormProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState({
    company_name: '',
    company_website: '',
    company_logo_url: '',
    location: '',
    employment_type: 'full-time',
    is_current: false,
    start_date: '',
    end_date: '',
    status: 'draft' as const,
    position: '',
    department: '',
    description: '',
  })

  useEffect(() => {
    if (experience) {
      setFormData({
        company_name: experience.company_name,
        company_website: experience.company_website || '',
        company_logo_url: experience.company_logo_url || '',
        location: experience.location_en || '',
        employment_type: experience.employment_type || 'full-time',
        is_current: experience.is_current,
        start_date: experience.start_date,
        end_date: experience.end_date || '',
        status: experience.status,
        position: experience.translations[0]?.position || '',
        department: experience.translations[0]?.department || '',
        description: experience.translations[0]?.description || '',
      })
    }
  }, [experience])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const employmentTypes = [
    { value: 'full-time', label: t('full_time') },
    { value: 'part-time', label: t('part_time') },
    { value: 'contract', label: t('contract') },
    { value: 'freelance', label: t('freelance') },
  ]

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold">
          {experience ? 'Edit Experience' : 'Add Experience'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {experience ? 'Update work experience details' : 'Add new work experience'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="company_name">Company Name *</Label>
            <Input
              id="company_name"
              value={formData.company_name}
              onChange={(e) => handleChange('company_name', e.target.value)}
              placeholder="Company name"
              required
            />
          </div>

          <div>
            <Label htmlFor="company_website">Company Website</Label>
            <Input
              id="company_website"
              type="url"
              value={formData.company_website}
              onChange={(e) => handleChange('company_website', e.target.value)}
              placeholder="https://company.com"
            />
          </div>

          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="City, Country"
            />
          </div>

          <div>
            <Label htmlFor="employment_type">Employment Type *</Label>
            <select
              id="employment_type"
              value={formData.employment_type}
              onChange={(e) => handleChange('employment_type', e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              required
            >
              {employmentTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="position">Position *</Label>
            <Input
              id="position"
              value={formData.position}
              onChange={(e) => handleChange('position', e.target.value)}
              placeholder="Job position"
              required
            />
          </div>

          <div>
            <Label htmlFor="department">Department</Label>
            <Input
              id="department"
              value={formData.department}
              onChange={(e) => handleChange('department', e.target.value)}
              placeholder="Department"
            />
          </div>

          <div>
            <Label htmlFor="start_date">Start Date *</Label>
            <Input
              id="start_date"
              type="date"
              value={formData.start_date}
              onChange={(e) => handleChange('start_date', e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="end_date">End Date</Label>
            <Input
              id="end_date"
              type="date"
              value={formData.end_date}
              onChange={(e) => handleChange('end_date', e.target.value)}
              disabled={formData.is_current}
            />
          </div>

          <div className="flex items-center space-x-2">
            <input
              id="is_current"
              type="checkbox"
              checked={formData.is_current}
              onChange={(e) => handleChange('is_current', e.target.checked)}
              className="rounded border-input"
            />
            <Label htmlFor="is_current">Currently working here</Label>
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description *</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Describe your role and responsibilities"
          rows={4}
          required
        />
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

      <div className="flex justify-end space-x-4 pt-6 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {experience ? 'Update Experience' : 'Create Experience'}
        </Button>
      </div>
    </form>
  )
}