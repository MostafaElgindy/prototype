'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useLanguage } from '@/hooks/use-language'
import { getContactMessages, archiveContactMessage } from '@/lib/database/operations'
import { ContactMessage } from '@/types/database'
import { Mail, Archive, Trash2, Calendar, User } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { DataTable } from '@/components/admin/data-table'
import { toast } from '@/hooks/use-toast'
import { useRequireAdmin } from '@/hooks/use-admin'

export default function AdminMessagesPage() {
  const { t } = useLanguage()
  const queryClient = useQueryClient()
  const { isAdmin, loading } = useRequireAdmin()
  const [showArchived, setShowArchived] = useState(false)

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

  const { data: messages, isLoading } = useQuery<ContactMessage[]>({
    queryKey: ['contact-messages', showArchived],
    queryFn: () => getContactMessages(showArchived),
  })

  const archiveMutation = useMutation({
    mutationFn: archiveContactMessage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-messages'] })
      toast({
        title: t('success'),
        description: 'Message archived successfully',
        variant: 'success',
      })
    },
    onError: () => {
      toast({
        title: t('error'),
        description: 'Failed to archive message',
        variant: 'destructive',
      })
    },
  })

  const handleArchive = (id: string) => {
    archiveMutation.mutate(id)
  }

  const handleView = (message: ContactMessage) => {
    // Show message details in modal or navigate to detail page
    alert(`Message from ${message.name}\n\nEmail: ${message.email}\nSubject: ${message.subject}\n\n${message.message}`)
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this message? This cannot be undone.')) {
      // For now, we'll just archive. In a real app, you'd have a delete mutation
      handleArchive(id)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Contact Messages</h1>
          <p className="text-muted-foreground">Manage messages from contact form</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={showArchived ? 'outline' : 'default'}
            onClick={() => setShowArchived(false)}
          >
            New ({messages?.filter(m => !m.archived).length || 0})
          </Button>
          <Button
            variant={showArchived ? 'default' : 'outline'}
            onClick={() => setShowArchived(true)}
          >
            Archived ({messages?.filter(m => m.archived).length || 0})
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">{t('loading')}</p>
        </div>
      ) : (
        <DataTable
          data={messages || []}
          columns={[
            { 
              key: 'name', 
              label: 'Name', 
              sortable: true,
              render: (message: ContactMessage) => (
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{message.name}</span>
                </div>
              )
            },
            { 
              key: 'email', 
              label: 'Email', 
              sortable: true,
              render: (message: ContactMessage) => (
                <span className="text-sm text-muted-foreground">
                  {message.email}
                </span>
              )
            },
            { 
              key: 'subject', 
              label: 'Subject', 
              sortable: true,
              render: (message: ContactMessage) => (
                <div className="max-w-xs truncate">
                  {message.subject || '(No Subject)'}
                </div>
              )
            },
            { 
              key: 'message', 
              label: 'Message', 
              sortable: false,
              render: (message: ContactMessage) => (
                <div className="max-w-md truncate text-sm text-muted-foreground">
                  {message.message}
                </div>
              )
            },
            { 
              key: 'created_at', 
              label: 'Date', 
              sortable: true,
              render: (message: ContactMessage) => (
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {new Date(message.created_at).toLocaleDateString()}
                </div>
              )
            },
            { 
              key: 'status', 
              label: 'Status', 
              sortable: true,
              render: (message: ContactMessage) => (
                <Badge variant={message.archived ? 'secondary' : 'default'}>
                  {message.archived ? 'Archived' : 'New'}
                </Badge>
              )
            },
          ]}
          onEdit={handleView}
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}