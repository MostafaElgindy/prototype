'use client'

import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import Image from 'next/image'
import { Award, Target, Zap } from 'lucide-react'
import { useLanguage } from '@/hooks/use-language'

const STATS = [
  { label: { en: 'Years Experience', ar: 'سنوات الخبرة' }, value: '5+' },
  { label: { en: 'Projects Completed', ar: 'المشاريع المكتملة' }, value: '50+' },
  { label: { en: 'Happy Clients', ar: 'العملاء السعداء' }, value: '30+' },
  { label: { en: 'Awards Won', ar: 'الجوائز المحصلة' }, value: '10+' },
]

export function AboutSection() {
  const { t, language } = useLanguage()
  const isRTL = language?.direction === 'rtl'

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

  return (
    <section id="about" className="py-20 relative">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            {t('about_title')}
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('about_subtitle')}
          </p>
        </motion.div>

        <motion.div
          className={cn("grid grid-cols-1 lg:grid-cols-2 gap-12 items-center", isRTL && "rtl")}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {/* Left Side - Image */}
          <motion.div variants={itemVariants} className="relative">
            <div className="relative w-full max-w-md mx-auto">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 rounded-2xl transform rotate-6" />
              <div className="relative bg-card rounded-2xl overflow-hidden shadow-2xl">
                <Image
                  src="/profile.jpg"
                  alt={t('profile_alt')}
                  width={500}
                  height={600}
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </motion.div>

          {/* Right Side - Content */}
          <motion.div variants={itemVariants} className="space-y-6">
            <h3 className="text-3xl font-bold">
              {t('about_heading')}
            </h3>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {t('about_paragraph_1')}
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {t('about_paragraph_2')}
            </p>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              {[
                { icon: Target, title: { en: 'Mission', ar: 'المهمة' }, desc: { en: 'Deliver excellence', ar: 'توصيل التميز' } },
                { icon: Award, title: { en: 'Vision', ar: 'الرؤية' }, desc: { en: 'Innovate constantly', ar: 'الابتكار المستمر' } },
                { icon: Zap, title: { en: 'Values', ar: 'القيم' }, desc: { en: 'Integrity first', ar: 'النزاهة أولاً' } },
              ].map((item, index) => (
                <motion.div
                  key={item.title.en}
                  className="text-center"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
                    <item.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h4 className="font-semibold mb-1">
                    {item.title[language?.code as keyof typeof item.title]}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {item.desc[language?.code as keyof typeof item.desc]}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Stats */}
            <motion.div
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
            >
              {STATS.map((stat, index) => (
                <motion.div
                  key={stat.label.en}
                  className="text-center"
                  whileHover={{ scale: 1.05 }}
                >
                  <motion.h4
                    className="text-3xl font-bold text-primary"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.7 + index * 0.1, type: 'spring' }}
                  >
                    {stat.value}
                  </motion.h4>
                  <p className="text-sm text-muted-foreground">
                    {stat.label[language?.code as keyof typeof stat.label]}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}