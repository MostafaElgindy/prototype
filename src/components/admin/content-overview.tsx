'use client'

import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useLanguage } from '@/hooks/use-language'
import { getProjects, getSkills, getServices, getExperience, getEducation, getTestimonials } from '@/lib/database/operations'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

const CONTENT_TYPES = [
  {
    key: 'projects',
    title: 'Projects',
    description: 'Manage portfolio projects',
    color: 'bg-blue-500',
    getData: () => getProjects('all'),
  },
  {
    key: 'skills',
    title: 'Skills',
    description: 'Manage skills and expertise',
    color: 'bg-green-500',
    getData: () => getSkills('all'),
  },
  {
    key: 'services',
    title: 'Services',
    description: 'Manage offered services',
    color: 'bg-purple-500',
    getData: () => getServices('all'),
  },
  {
    key: 'experience',
    title: 'Experience',
    description: 'Manage work experience',
    color: 'bg-orange-500',
    getData: () => getExperience('all'),
  },
  {
    key: 'education',
    title: 'Education',
    description: 'Manage education history',
    color: 'bg-pink-500',
    getData: () => getEducation('all'),
  },
  {
    key: 'testimonials',
    title: 'Testimonials',
    description: 'Manage client testimonials',
    color: 'bg-indigo-500',
    getData: () => getTestimonials('all'),
  },
]

export function ContentOverview() {
  const { t } = useLanguage()
  const router = useRouter()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Content Management</CardTitle>
        <CardDescription>Manage all portfolio content</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {CONTENT_TYPES.map((content, index) => (
            <motion.div
              key={content.key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted transition-colors"
            >
              <div className="flex items-center space-x-4">
                <div className={`w-3 h-3 rounded-full ${content.color}`} />
                <div>
                  <h4 className="font-medium">{content.title}</h4>
                  <p className="text-sm text-muted-foreground">{content.description}</p>
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => router.push(`/admin/${content.key}`)}
              >
                Manage
              </Button>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
