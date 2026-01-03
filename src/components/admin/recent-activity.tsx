'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useLanguage } from '@/hooks/use-language'
import { motion } from 'framer-motion'
import { Clock, Plus, Edit, Trash2 } from 'lucide-react'

interface ActivityItem {
  id: string
  type: 'create' | 'update' | 'delete'
  title: string
  description: string
  timestamp: string
}

const MOCK_ACTIVITIES: ActivityItem[] = [
  {
    id: '1',
    type: 'create',
    title: 'New Project Created',
    description: 'Created "E-commerce Platform" project',
    timestamp: '2 hours ago',
  },
  {
    id: '2',
    type: 'update',
    title: 'Skills Updated',
    description: 'Updated React and Next.js skills to 95%',
    timestamp: '5 hours ago',
  },
  {
    id: '3',
    type: 'create',
    title: 'New Service Added',
    description: 'Added "Enterprise Consulting" service',
    timestamp: '1 day ago',
  },
  {
    id: '4',
    type: 'update',
    title: 'Experience Modified',
    description: 'Updated Senior Developer position details',
    timestamp: '2 days ago',
  },
]

const getActivityIcon = (type: ActivityItem['type']) => {
  switch (type) {
    case 'create':
      return Plus
    case 'update':
      return Edit
    case 'delete':
      return Trash2
    default:
      return Clock
  }
}

const getActivityColor = (type: ActivityItem['type']) => {
  switch (type) {
    case 'create':
      return 'text-green-600'
    case 'update':
      return 'text-blue-600'
    case 'delete':
      return 'text-red-600'
    default:
      return 'text-gray-600'
  }
}

export function RecentActivity() {
  const { t } = useLanguage()

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('recent_activity')}</CardTitle>
        <CardDescription>Latest portfolio updates</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {MOCK_ACTIVITIES.map((activity, index) => {
            const Icon = getActivityIcon(activity.type)
            const color = getActivityColor(activity.type)

            return (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted transition-colors"
              >
                <Icon className={`h-5 w-5 ${color} mt-0.5`} />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium">{activity.title}</p>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 mr-1" />
                    {activity.timestamp}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
