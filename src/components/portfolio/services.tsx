'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { useLanguage } from '@/hooks/use-language'
import { useQuery } from '@tanstack/react-query'
import { getServices } from '@/lib/database/operations'
import { ServiceWithTranslations } from '@/types/database'
import { cn } from '@/lib/utils'
import { useInView } from 'react-intersection-observer'

export function ServicesSection() {
  const { t, language } = useLanguage()
  const isRTL = language?.direction === 'rtl'

  const { data: services, isLoading } = useQuery<ServiceWithTranslations[]>({
    queryKey: ['services'],
    queryFn: () => getServices('published'),
  })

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

  const getTranslation = (translations: any[], field: string) => {
    const translation = translations.find(
      (t) => t.language.code === language?.code
    )
    return translation?.[field] || ''
  }

  const ServiceCard = ({ service }: { service: ServiceWithTranslations }) => {
    const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 })
    const translation = service.translations.find(t => t.language.code === language?.code)
    
    return (
      <motion.div
        ref={ref}
        variants={itemVariants}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="h-full"
      >
        <Card className="group h-full hover:shadow-lg transition-all duration-300 hover:scale-105">
          <CardContent className="p-8 text-center">
            {/* Icon */}
            <div
              className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center text-3xl transition-transform duration-300 group-hover:scale-110"
              style={{ backgroundColor: service.color + '20', color: service.color }}
            >
              {service.icon}
            </div>

            {/* Title */}
            <h3 className="text-xl font-semibold mb-3">
              {translation?.title}
            </h3>

            {/* Subtitle */}
            {translation?.subtitle && (
              <p className="text-muted-foreground mb-4">
                {translation.subtitle}
              </p>
            )}

            {/* Description */}
            <p className="text-muted-foreground mb-6 flex-grow">
              {translation?.description}
            </p>

            {/* Features */}
            {translation?.features && translation.features.length > 0 && (
              <ul className="text-left space-y-2 mb-6">
                {translation.features.slice(0, 4).map((feature, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="text-primary">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            )}

            {/* Pricing */}
            <div className="mb-6">
              <div className="text-2xl font-bold text-primary">
                {service.price}
              </div>
              {service.duration && (
                <div className="text-sm text-muted-foreground">
                  {service.duration}
                </div>
              )}
            </div>

            {/* CTA Button */}
            <button className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-primary/90 transition-colors">
              {t('get_started')}
            </button>
          </CardContent>
        </Card>
      </motion.div>
    )
  }

  return (
    <section id="services" className="py-20">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            {t('services_title')}
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('services_subtitle')}
          </p>
        </motion.div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
            <p className="text-muted-foreground">{t('loading')}</p>
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {services?.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </motion.div>
        )}

        {services && services.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">{t('no_services_found')}</p>
          </div>
        )}
      </div>
    </section>
  )
}