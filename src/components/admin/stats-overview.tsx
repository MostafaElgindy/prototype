'use client'

import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useLanguage } from '@/hooks/use-language'
import { getProjects, getServices, getContactMessages } from '@/lib/database/operations'
import { Building2, Mail, CheckCircle, Clock } from 'lucide-react'
import { motion } from 'framer-motion'

export function StatsOverview() {
  const { t } = useLanguage()
  
  const { data: projects } = useQuery({
    queryKey: ['projects-all'],
    queryFn: () => getProjects('all'),
  })
  
  const { data: services } = useQuery({
    queryKey: ['services-all'],
    queryFn: () => getServices('all'),
  })
  
  const { data: messages } = useQuery({
    queryKey: ['contact-messages-unread'],
    queryFn: () => getContactMessages(false),
  })

  const stats = [
    {
      title: t('total_projects'),
      value: projects?.length || 0,
      description: ".active === 'published', 'published') : 0} ${t('published')}",
      icon: Building2,
      color: 'text-blue-600',
    },
    {
      title: t('active_services'),
      value: services?.length || 0,
      description: "e.status === 'published', 'published') : 0} ${t('active')}",
      icon: CheckCircle,
      color: 'text-green-600',
    },
    {
      title: t('contact_messages'),
      value: messages?.length || 0,
      icon: Mail,
      color: 'text-purple-600',
    },
    {
      title: t('pending_reviews'),
      value: 5,
      icon: Clock,
      color: 'text-orange-600',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        return (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold">
                      {stat.value}
                    </p>
                    {stat.description && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {stat.description}
                      </p>
                    )}
                  </div>
                  <Icon className={`h-8 w-8 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )
      })}
    </div>
  )
}
