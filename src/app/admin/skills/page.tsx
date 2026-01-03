'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLanguage } from '@/hooks/use-language'
import { getSkills, createSkill, updateSkill, deleteSkill } from '@/lib/database/operations'
import { SkillWithTranslations } from '@/types/database'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { DataTable } from '@/components/admin/data-table'
import { toast } from '@/hooks/use-toast'
import { useRequireAdmin } from '@/hooks/use-admin'

export default function AdminSkillsPage() {
  const router = useRouter()
  const { t, language } = useLanguage()
  const queryClient = useQueryClient()
  const { isAdmin, loading } = useRequireAdmin()
  
  const [selectedSkill, setSelectedSkill] = useState<SkillWithTranslations | null>(null)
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

  const { data: skills, isLoading } = useQuery<SkillWithTranslations[]>({
    queryKey: ['admin-skills'],
    queryFn: () => getSkills('all'),
  })

  const createMutation = useMutation({
    mutationFn: createSkill,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] })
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
        description: 'Failed to create skill',
        variant: 'destructive',
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateSkill(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] })
      toast({
        title: t('success'),
        description: t('item_updated'),
        variant: 'success',
      })
      setIsFormOpen(false)
      setSelectedSkill(null)
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to update skill',
        variant: 'destructive',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteSkill,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] })
      toast({
        title: t('success'),
        description: t('item_deleted'),
        variant: 'success',
      })
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to delete skill',
        variant: 'destructive',
      })
    },
  })

  const handleCreate = () => {
    setSelectedSkill(null)
    setIsFormOpen(true)
  }

  const handleEdit = (skill: SkillWithTranslations) => {
    setSelectedSkill(skill)
    setIsFormOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm(t('delete_confirm'))) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (formData: any) => {
    if (selectedSkill) {
      updateMutation.mutate({ id: selectedSkill.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('skills')}</h1>
          <p className="text-muted-foreground">Manage your skills and expertise</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Skill
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">{t('loading')}</p>
        </div>
      ) : (
        <DataTable
          data={skills || []}
          columns={[
            { key: 'name', label: 'Name', sortable: true },
            { key: 'level', label: 'Level', sortable: true },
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
              <SkillForm
                skill={selectedSkill}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setIsFormOpen(false)
                  setSelectedSkill(null)
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

interface SkillFormProps {
  skill: SkillWithTranslations | null
  onSubmit: (data: any) => void
  onCancel: () => void
}

function SkillForm({ skill, onSubmit, onCancel }: SkillFormProps) {
  const { t, language } = useLanguage()
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    level: 80,
    status: 'draft' as const,
    icon: '💻',
    color: '#3B82F6',
  })

  useEffect(() => {
    if (skill) {
      setFormData({
        name: skill.translations.find(t => t.language.code === language?.code)?.name || '',
        description: skill.translations.find(t => t.language.code === language?.code)?.description || '',
        level: skill.level,
        status: skill.status,
        icon: skill.icon,
        color: skill.color,
      })
    }
  }, [skill, language])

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
          {skill ? 'Edit Skill' : 'Add Skill'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {skill ? 'Update skill details' : 'Add a new skill to your portfolio'}
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="name">Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Skill name"
            required
          />
        </div>

        <div>
          <Label htmlFor="description">Description *</Label>
          <Textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Skill description"
            rows={3}
            required
          />
        </div>

        <div>
          <Label htmlFor="level">Level (0-100) *</Label>
          <Input
            id="level"
            type="number"
            min="0"
            max="100"
            value={formData.level}
            onChange={(e) => handleChange('level', parseInt(e.target.value))}
            required
          />
        </div>

        <div>
          <Label htmlFor="icon">Icon</Label>
          <Input
            id="icon"
            value={formData.icon}
            onChange={(e) => handleChange('icon', e.target.value)}
            placeholder="🚀"
            maxLength={2}
          />
        </div>

        <div>
          <Label htmlFor="color">Color</Label>
          <Input
            id="color"
            type="color"
            value={formData.color}
            onChange={(e) => handleChange('color', e.target.value)}
            className="h-10"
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
      </div>

      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {skill ? 'Update Skill' : 'Create Skill'}
        </Button>
      </div>
    </form>
  )
}