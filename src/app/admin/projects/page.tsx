'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLanguage } from '@/hooks/use-language'
import { getProjects, createProject, updateProject, deleteProject } from '@/lib/database/operations'
import { ProjectWithTranslations } from '@/types/database'
import { Plus, Edit, Trash2, Eye } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { DataTable } from '@/components/admin/data-table'
import { toast } from '@/hooks/use-toast'
import { useRequireAdmin } from '@/hooks/use-admin'

export default function AdminProjectsPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const queryClient = useQueryClient()
  const { isAdmin, loading } = useRequireAdmin()
  
  const [selectedProject, setSelectedProject] = useState<ProjectWithTranslations | null>(null)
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

  const { data: projects, isLoading } = useQuery<ProjectWithTranslations[]>({
    queryKey: ['admin-projects'],
    queryFn: () => getProjects('all'),
  })

  const createMutation = useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] })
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
        description: 'Failed to create project',
        variant: 'destructive',
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] })
      toast({
        title: t('success'),
        description: t('item_updated'),
        variant: 'success',
      })
      setIsFormOpen(false)
      setSelectedProject(null)
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to update project',
        variant: 'destructive',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] })
      toast({
        title: t('success'),
        description: t('item_deleted'),
        variant: 'success',
      })
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to delete project',
        variant: 'destructive',
      })
    },
  })

  const handleCreate = () => {
    setSelectedProject(null)
    setIsFormOpen(true)
  }

  const handleEdit = (project: ProjectWithTranslations) => {
    setSelectedProject(project)
    setIsFormOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm(t('delete_confirm'))) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (formData: any) => {
    if (selectedProject) {
      updateMutation.mutate({ id: selectedProject.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('projects')}</h1>
          <p className="text-muted-foreground">{t('manage_projects')}</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          {t('add_project')}
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">{t('loading')}</p>
        </div>
      ) : (
        <DataTable
          data={projects || []}
          columns={[
            { key: 'title', label: 'Title', sortable: true },
            { key: 'category', label: 'Category', sortable: true },
            { key: 'status', label: 'Status', sortable: true },
            { key: 'order_index', label: 'Order', sortable: true },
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
              className="bg-card rounded-lg p-6 max-w-2xl w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <ProjectForm
                project={selectedProject}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setIsFormOpen(false)
                  setSelectedProject(null)
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

interface ProjectFormProps {
  project: ProjectWithTranslations | null
  onSubmit: (data: any) => void
  onCancel: () => void
}

function ProjectForm({ project, onSubmit, onCancel }: ProjectFormProps) {
  const { t, language } = useLanguage()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'draft' as const,
    category_id: '',
    featured_image_url: '',
  })

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.translations.find(t => t.language.code === language?.code)?.title || '',
        description: project.translations.find(t => t.language.code === language?.code)?.description || '',
        status: project.status,
        category_id: project.category_id || '',
        featured_image_url: project.featured_image_url || '',
      })
    }
  }, [project, language])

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
          {project ? 'Edit Project' : 'Add Project'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {project ? 'Update project details' : 'Create a new portfolio project'}
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="Project title"
            required
          />
        </div>

        <div>
          <Label htmlFor="description">Description *</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Project description"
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

        <div>
          <Label htmlFor="featured_image_url">Featured Image URL</Label>
          <Input
            id="featured_image_url"
            type="url"
            value={formData.featured_image_url}
            onChange={(e) => handleChange('featured_image_url', e.target.value)}
            placeholder="https://example.com/image.jpg"
          />
        </div>
      </div>

      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {project ? 'Update Project' : 'Create Project'}
        </Button>
      </div>
    </form>
  )
}