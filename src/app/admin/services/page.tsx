'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLanguage } from '@/hooks/use-language'
import { getServices, createService, updateService, deleteService } from '@/lib/database/operations'
import { ServiceWithTranslations } from '@/types/database'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { DataTable } from '@/components/admin/data-table'
import { toast } from '@/hooks/use-toast'
import { useRequireAdmin } from '@/hooks/use-admin'
import { Textarea } from '@/components/ui/textarea'

export default function AdminServicesPage() {
  const router = useRouter()
  const { t, language } = useLanguage()
  const queryClient = useQueryClient()
  const { isAdmin, loading } = useRequireAdmin()
  
  const [selectedService, setSelectedService] = useState<ServiceWithTranslations | null>(null)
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

  const { data: services, isLoading } = useQuery<ServiceWithTranslations[]>({
    queryKey: ['admin-services'],
    queryFn: () => getServices('all'),
  })

  const createMutation = useMutation({
    mutationFn: createService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-services'] })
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
        description: 'Failed to create service',
        variant: 'destructive',
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateService(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-services'] })
      toast({
        title: t('success'),
        description: t('item_updated'),
        variant: 'success',
      })
      setIsFormOpen(false)
      setSelectedService(null)
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to update service',
        variant: 'destructive',
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-services'] })
      toast({
        title: t('success'),
        description: t('item_deleted'),
        variant: 'success',
      })
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to delete service',
        variant: 'destructive',
      })
    },
  })

  const handleCreate = () => {
    setSelectedService(null)
    setIsFormOpen(true)
  }

  const handleEdit = (service: ServiceWithTranslations) => {
    setSelectedService(service)
    setIsFormOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm(t('delete_confirm'))) {
      deleteMutation.mutate(id)
    }
  }

  const handleSubmit = (formData: any) => {
    if (selectedService) {
      updateMutation.mutate({ id: selectedService.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t('services_title')}</h1>
          <p className="text-muted-foreground">Manage services you offer</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Service
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">{t('loading')}</p>
        </div>
      ) : (
        <DataTable
          data={services || []}
          columns={[
            { key: 'name', label: 'Name', sortable: true },
            { key: 'price', label: 'Price', sortable: true },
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
              <ServiceForm
                service={selectedService}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setIsFormOpen(false)
                  setSelectedService(null)
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

interface ServiceFormProps {
  service: ServiceWithTranslations | null
  onSubmit: (data: any) => void
  onCancel: () => void
}

function ServiceForm({ service, onSubmit, onCancel }: ServiceFormProps) {
  const { t, language } = useLanguage()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    duration: '',
    status: 'draft' as const,
    icon: '🔧',
    color: '#3B82F6',
    features: [],
  })
  const [newFeature, setNewFeature] = useState('')

  useEffect(() => {
    if (service) {
      setFormData({
        title: service.translations.find(t => t.language.code === language?.code)?.title || '',
        description: service.translations.find(t => t.language.code === language?.code)?.description || '',
        price: service.price || '',
        duration: service.duration || '',
        status: service.status,
        icon: service.icon || '🔧',
        color: service.color || '#3B82F6',
        features: service.translations.find(t => t.language.code === language?.code)?.features || [],
      })
    }
  }, [service, language])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const addFeature = () => {
    if (newFeature.trim()) {
      handleChange('features', [...formData.features, newFeature.trim()])
      setNewFeature('')
    }
  }

  const removeFeature = (index: number) => {
    const updatedFeatures = formData.features.filter((_, i) => i !== index)
    handleChange('features', updatedFeatures)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold">
          {service ? 'Edit Service' : 'Add Service'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {service ? 'Update service details' : 'Add a new service to your portfolio'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Service title"
              required
            />
          </div>

          <div>
            <Label htmlFor="price">Price</Label>
            <Input
              id="price"
              value={formData.price}
              onChange={(e) => handleChange('price', e.target.value)}
              placeholder="Starting at $500"
            />
          </div>

          <div>
            <Label htmlFor="duration">Duration</Label>
            <Input
              id="duration"
              value={formData.duration}
              onChange={(e) => handleChange('duration', e.target.value)}
              placeholder="2-4 weeks"
            />
          </div>

          <div>
            <Label htmlFor="icon">Icon</Label>
            <Input
              id="icon"
              value={formData.icon}
              onChange={(e) => handleChange('icon', e.target.value)}
              placeholder="🔧"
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
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Service description"
              rows={6}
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
        </div>
      </div>

      <div>
        <Label>Features</Label>
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              placeholder="Add a feature"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
            />
            <Button type="button" onClick={addFeature}>
              Add
            </Button>
          </div>
          {formData.features.length > 0 && (
            <div className="space-y-1">
              {formData.features.map((feature, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                  <span className="text-sm">{feature}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFeature(index)}
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end space-x-4 pt-6 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {service ? 'Update Service' : 'Create Service'}
        </Button>
      </div>
    </form>
  )
}