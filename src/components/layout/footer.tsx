'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useLanguage } from '@/hooks/use-language'

const FOOTER_SECTIONS = [
  {
    title: { en: 'Quick Links', ar: 'روابط سريعة' },
    links: [
      { key: 'hero', label: { en: 'Home', ar: 'الرئيسية' } },
      { key: 'about', label: { en: 'About', ar: 'عني' } },
      { key: 'skills', label: { en: 'Skills', ar: 'المهارات' } },
      { key: 'projects', label: { en: 'Projects', ar: 'المشاريع' } },
      { key: 'contact', label: { en: 'Contact', ar: 'اتصال' } },
    ],
  },
  {
    title: { en: 'Services', ar: 'الخدمات' },
    links: [
      { key: 'web', label: { en: 'Web Development', ar: 'تطوير الويب' } },
      { key: 'mobile', label: { en: 'Mobile Development', ar: 'تطوير الموبايل' } },
      { key: 'design', label: { en: 'UI/UX Design', ar: 'تصميم الواجهات' } },
      { key: 'consulting', label: { en: 'Consulting', ar: 'الاستشارات' } },
    ],
  },
  {
    title: { en: 'Connect', ar: 'تواصل' },
    links: [
      { key: 'github', label: { en: 'GitHub', ar: 'جيت هاب' }, href: 'https://github.com' },
      { key: 'linkedin', label: { en: 'LinkedIn', ar: 'لينكد إن' }, href: 'https://linkedin.com' },
      { key: 'twitter', label: { en: 'Twitter', ar: 'تويتر' }, href: 'https://twitter.com' },
      { key: 'email', label: { en: 'Email', ar: 'البريد' }, href: 'mailto:contact@example.com' },
    ],
  },
]

export function Footer() {
  const { t, language } = useLanguage()
  const currentYear = new Date().getFullYear()
  const isRTL = language?.direction === 'rtl'

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <footer className="bg-muted py-12 mt-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Section */}
          <div className="md:col-span-1">
            <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-4 block">
              Portfolio
            </Link>
            <p className="text-muted-foreground text-sm">
              {t('footer_description')}
            </p>
          </div>

          {/* Footer Sections */}
          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title.en}>
              <h3 className="font-semibold mb-4">
                {section.title[language?.code as keyof typeof section.title]}
              </h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.key}>
                    {link.href ? (
                      <Link
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary transition-colors text-sm"
                      >
                        {link.label[language?.code as keyof typeof link.label]}
                      </Link>
                    ) : (
                      <button
                        onClick={() => scrollToSection(link.key)}
                        className="text-muted-foreground hover:text-primary transition-colors text-sm text-left"
                      >
                        {link.label[language?.code as keyof typeof link.label]}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-muted-foreground text-sm text-center md:text-left"
            >
              © {currentYear} Portfolio Platform. {t('all_rights_reserved')}
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex space-x-4 mt-4 md:mt-0"
            >
              <Link href="/privacy" className="text-muted-foreground hover:text-primary text-sm">
                {t('privacy_policy')}
              </Link>
              <Link href="/terms" className="text-muted-foreground hover:text-primary text-sm">
                {t('terms_of_service')}
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </footer>
  )
}