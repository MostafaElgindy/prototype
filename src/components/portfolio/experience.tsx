'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useLanguage } from '@/hooks/use-language'
import { useQuery } from '@tanstack/react-query'
import { getExperience } from '@/lib/database/operations'
import { ExperienceWithTranslations } from '@/types/database'
import { cn } from '@/lib/utils'
import { formatDateRange } from '@/lib/utils'
import { Building2, MapPin, Calendar } from 'lucide-react'
import { useInView } from 'react-intersection-observer'

export function ExperienceSection() {
  const { t, language } = useLanguage()
  const isRTL = language?.direction === 'rtl'

  const { data: experience, isLoading } = useQuery<ExperienceWithTranslations[]>({
    queryKey: ['experience'],
    queryFn: () => getExperience('published'),
  })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { x: isRTL ? 50 : -50, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  }

  const ExperienceCard = ({ exp }: { exp: ExperienceWithTranslations }) => {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 })
    const translation = exp.translations.find(t => t.language.code === language?.code)
    const location = language?.code === 'ar' ? exp.location_ar : exp.location_en
    const employmentTypes = {
      'full-time': t('full_time'),
      'part-time': t('part_time'),
      'contract': t('contract'),
      'freelance': t('freelance'),
    }

    return (
      <motion.div
        ref={ref}
        variants={itemVariants}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="relative"
      >
        {/* Timeline line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-primary/20 -z-10" />
        
        <Card className="ml-8 hover:shadow-lg transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              {/* Company Logo */}
              {exp.company_logo_url ? (
                <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                  <img
                    src={exp.company_logo_url}
                    alt={exp.company_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
              )}

              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-lg">
                      {translation?.position}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                      <Building2 className="h-4 w-4" />
                      <span>
                        {exp.company_name}
                        {exp.company_website && (
                          <span className="ml-2">
                            <a
                              href={exp.company_website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                            >
                              {t('visit_website')}
                            </a>
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                  <Badge variant="outline">
                    {employmentTypes[exp.employment_type as keyof typeof employmentTypes]}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {formatDateRange(exp.start_date, exp.end_date, language?.code || 'en', exp.is_current)}
                  </div>
                  {location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {location}
                    </div>
                  )}
                </div>

                {translation?.department && (
                  <Badge variant="secondary" className="mb-3">
                    {translation.department}
                  </Badge>
                )}

                {translation?.description && (
                  <p className="text-muted-foreground mb-3">
                    {translation.description}
                  </p>
                )}

                {/* Responsibilities */}
                {translation?.responsibilities && translation.responsibilities.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-medium mb-2">{t('key_responsibilities')}</h4>
                    <ul className="space-y-1">
                      {translation.responsibilities.map((resp, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          {resp}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Achievements */}
                {translation?.achievements && translation.achievements.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-medium mb-2">{t('key_achievements')}</h4>
                    <ul className="space-y-1">
                      {translation.achievements.map((achievement, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-accent mt-1">🏆</span>
                          {achievement}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  return (
    <section id="experience" className="py-20">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            {t('experience_title')}
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('experience_subtitle')}
          </p>
        </motion.div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
            <p className="text-muted-foreground">{t('loading')}</p>
          </div>
        ) : (
          <motion.div
            className="max-w-4xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {experience?.map((exp) => (
              <ExperienceCard key={exp.id} exp={exp} />
            ))}
          </motion.div>
        )}
      </div>
    </section>
  )
}