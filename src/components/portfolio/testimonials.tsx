'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { useLanguage } from '@/hooks/use-language'
import { useQuery } from '@tanstack/react-query'
import { getTestimonials } from '@/lib/database/operations'
import { TestimonialWithTranslations } from '@/types/database'
import { cn } from '@/lib/utils'
import { Star, Quote } from 'lucide-react'
import { useInView } from 'react-intersection-observer'

export function TestimonialsSection() {
  const { t, language } = useLanguage()
  const isRTL = language?.direction === 'rtl'

  const { data: testimonials, isLoading } = useQuery<TestimonialWithTranslations[]>({
    queryKey: ['testimonials'],
    queryFn: () => getTestimonials('published'),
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
    hidden: { scale: 0.9, opacity: 0, y: 20 },
    visible: {
      scale: 1,
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 100,
      },
    },
  }

  const TestimonialCard = ({ testimonial }: { testimonial: TestimonialWithTranslations }) => {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 })
    const translation = testimonial.translations.find(t => t.language.code === language?.code)
    
    return (
      <motion.div
        ref={ref}
        variants={itemVariants}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="h-full"
      >
        <Card className="h-full hover:shadow-lg transition-all duration-300">
          <CardContent className="p-8">
            {/* Quote Icon */}
            <div className="text-primary mb-4">
              <Quote className="h-8 w-8 opacity-30" />
            </div>

            {/* Testimonial Content */}
            <p className="text-muted-foreground mb-6 italic leading-relaxed">
              "{translation?.content}"
            </p>

            {/* Rating */}
            {testimonial.rating && (
              <div className="flex items-center gap-1 mb-6">
                {[...Array(5)].map((_, index) => (
                  <Star
                    key={index}
                    className={cn(
                      'h-4 w-4',
                      index < testimonial.rating ? 'fill-primary text-primary' : 'text-muted'
                    )}
                  />
                ))}
              </div>
            )}

            {/* Client Info */}
            <div className="flex items-center gap-4">
              <Avatar className="w-12 h-12">
                {testimonial.client_image_url ? (
                  <AvatarImage src={testimonial.client_image_url} alt={testimonial.client_name} />
                ) : (
                  <AvatarFallback>
                    {testimonial.client_name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                )}
              </Avatar>
              
              <div>
                <h4 className="font-semibold">
                  {testimonial.client_name}
                </h4>
                <div className="text-sm text-muted-foreground">
                  {testimonial.client_position}
                  {testimonial.client_company && (
                    <span className="ml-1">
                      at {testimonial.client_company}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Related Project */}
            {testimonial.project && (
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs text-muted-foreground">
                  {t('related_project')}: {testimonial.project.title}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  return (
    <section id="testimonials" className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            {t('testimonials_title')}
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('testimonials_subtitle')}
          </p>
        </motion.div>

        {isLoading ? (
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
            {testimonials?.map((testimonial) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} />
            ))}
          </motion.div>
        )}

        {testimonials && testimonials.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t('no_testimonials_found')}</p>
          </div>
        )}
      </div>
    </section>
  )
}