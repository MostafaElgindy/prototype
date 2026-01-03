'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useLanguage } from '@/hooks/use-language'
import { useQuery } from '@tanstack/react-query'
import { getProjects, getProjectCategories, getProjectTags } from '@/lib/database/operations'
import { ProjectWithTranslations, ProjectCategory } from '@/types/database'
import { cn } from '@/lib/utils'
import { ExternalLink, Github, Eye } from 'lucide-react'
import Image from 'next/image'
import { useInView } from 'react-intersection-observer'

interface ProjectFilters {
  category?: string
  tags?: string[]
  featured?: boolean
  search?: string
}

export function ProjectsSection() {
  const [filters, setFilters] = useState<ProjectFilters>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  
  const { t, language } = useLanguage()
  const isRTL = language?.direction === 'rtl'
  
  const { data: projects, isLoading: projectsLoading } = useQuery<ProjectWithTranslations[]>({
    queryKey: ['projects', filters],
    queryFn: () => getProjects('published', filters),
  })
  
  const { data: categories, isLoading: categoriesLoading } = useQuery<ProjectCategory[]>({
    queryKey: ['projectCategories'],
    queryFn: () => getProjectCategories('published'),
  })

  const getTranslation = (translations: any[], field: string) => {
    const translation = translations.find(
      (t) => t.language.code === language?.code
    )
    return translation?.[field] || ''
  }

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setFilters(prev => ({
      ...prev,
      category: category === 'all' ? undefined : category
    }))
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setFilters(prev => ({
      ...prev,
      search: query || undefined
    }))
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  }

  const ProjectCard = ({ project }: { project: ProjectWithTranslations }) => {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 })
    const translation = project.translations.find(t => t.language.code === language?.code)
    const categoryTranslation = project.category?.translations?.find(t => t.language.code === language?.code)

    return (
      <motion.div
        ref={ref}
        variants={itemVariants}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="h-full"
      >
        <Card className="group h-full overflow-hidden hover:shadow-lg transition-all duration-300">
          {/* Project Image */}
          <div className="relative aspect-video overflow-hidden">
            {project.featured_image_url ? (
              <Image
                src={project.featured_image_url}
                alt={translation?.title || ''}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <Eye className="h-12 w-12 text-muted-foreground" />
              </div>
            )}
            
            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <Button variant="secondary" size="sm">
                {t('view_details')}
              </Button>
            </div>

            {/* Featured Badge */}
            {project.is_featured && (
              <Badge className="absolute top-3 right-3" variant="default">
                {t('featured')}
              </Badge>
            )}
          </div>

          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-lg mb-1">
                  {translation?.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {translation?.subtitle}
                </p>
              </div>
              {categoryTranslation && (
                <Badge variant="outline">
                  {categoryTranslation.name}
                </Badge>
              )}
            </div>

            <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
              {translation?.description}
            </p>

            {/* Technologies */}
            {translation?.technologies && translation.technologies.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {translation.technologies.slice(0, 3).map((tech) => (
                  <Badge key={tech} variant="secondary" className="text-xs">
                    {tech}
                  </Badge>
                ))}
                {translation.technologies.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{translation.technologies.length - 3}
                  </Badge>
                )}
              </div>
            )}

            {/* Tags */}
            {project.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-4">
                {project.tags.slice(0, 2).map((tag) => (
                  <span key={tag.id} className="text-xs text-muted-foreground">
                    #{tag.name}
                  </span>
                ))}
              </div>
            )}
          </CardContent>

          <CardFooter className="p-6 pt-0 flex gap-2">
            {project.github_url && (
              <Button variant="outline" size="sm" className="flex-1 gap-2" asChild>
                <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
              </Button>
            )}
            {project.website_url && (
              <Button size="sm" className="flex-1 gap-2" asChild>
                <a href={project.website_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                  {t('visit_website')}
                </a>
              </Button>
            )}
          </CardFooter>
        </Card>
      </motion.div>
    )
  }

  return (
    <section id="projects" className="py-20">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            {t('projects_title')}
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('projects_subtitle')}
          </p>
        </motion.div>

        {/* Filters */}
        <div className="mb-8 space-y-4">
          {/* Search */}
          <div className="max-w-md mx-auto">
            <Input
              placeholder={t('search_projects')}
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Category Tabs */}
          <Tabs value={selectedCategory} onValueChange={handleCategoryChange} className="w-full">
            <TabsList className="flex flex-wrap justify-center gap-2">
              <TabsTrigger value="all">{t('all')}</TabsTrigger>
              {categories?.map((category) => {
                const translation = category.translations.find(t => t.language.code === language?.code)
                return (
                  <TabsTrigger key={category.id} value={category.id}>
                    {translation?.name}
                  </TabsTrigger>
                )
              })}
            </TabsList>
          </Tabs>
        </div>

        {projectsLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
            <p className="text-muted-foreground">{t('loading')}</p>
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <AnimatePresence>
              {projects?.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {projects && projects.length === 0 && !projectsLoading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t('no_projects_found')}</p>
          </div>
        )}
      </div>
    </section>
  )
}