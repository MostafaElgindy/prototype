'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useRouter } from 'next/navigation'
import { Plus, Edit, Settings, Globe, FileText, Mail } from 'lucide-react'
import { motion } from 'framer-motion'
import { useLanguage } from '@/hooks/use-language'

const QUICK_ACTIONS = [
  {
    key: 'new-project',
    title: 'Add Project',
    description: 'Create a new portfolio project',
    icon: Plus,
    action: '/admin/projects/new',
    color: 'bg-blue-500 hover:bg-blue-600',
  },
  {
    key: 'edit-content',
    title: 'Edit Content',
    description: 'Update existing content',
    icon: Edit,
    action: '/admin/content',
    color: 'bg-green-500 hover:bg-green-600',
  },
  {
    key: 'view-site',
    title: 'View Site',
    description: 'Preview your portfolio',
    icon: Globe,
    action: '/',
    color: 'bg-purple-500 hover:bg-purple-600',
  },
  {
    key: 'resume',
    title: 'Update Resume',
    description: 'Manage your resume/CV',
    icon: FileText,
    action: '/admin/resume',
    color: 'bg-orange-500 hover:bg-orange-600',
  },
  {
    key: 'settings',
    title: 'Settings',
    description: 'Configure site settings',
    icon: Settings,
    action: '/admin/settings',
    color: 'bg-gray-500 hover:bg-gray-600',
  },
  {
    key: 'messages',
    title: 'Messages',
    description: 'Check contact messages',
    icon: Mail,
    action: '/admin/messages',
    color: 'bg-indigo-500 hover:bg-indigo-600',
  },
]

export function QuickActions() {
  const { t } = useLanguage()
  const router = useRouter()

  const handleAction = (path: string) => {
    if (path.startsWith('/')) {
      router.push(path)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Common admin tasks</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUICK_ACTIONS.map((action, index) => {
            const Icon = action.icon
            return (
              <motion.div
                key={action.key}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Button
                  className={`w-full h-auto p-4 ${action.color}`}
                  variant="default"
                  size="lg"
                  onClick={() => handleAction(action.action)}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <Icon className="h-6 w-6" />
                    <span className="text-sm font-medium">{action.title}</span>
                    <span className="text-xs opacity-80">{action.description}</span>
                  </div>
                </Button>
              </motion.div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}