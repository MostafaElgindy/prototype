import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Noto_Sans_Arabic } from 'next/font/google'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { LanguageProvider } from '@/hooks/use-language'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { Toaster } from '@/components/ui/toaster'
import { getLanguages, getLanguageByCode } from '@/lib/database/operations'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })
const notoSansArabic = Noto_Sans_Arabic({ subsets: ['arabic'], variable: '--font-arabic' })

export const metadata: Metadata = {
  title: 'Portfolio Platform',
  description: 'Modern portfolio platform with admin dashboard',
  generator: 'Next.js',
  manifest: '/manifest.json',
  keywords: ['portfolio', 'developer', 'designer', 'nextjs', 'supabase'],
  authors: [{ name: 'Portfolio Platform' }],
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
}

interface RootLayoutProps {
  children: React.ReactNode
  params: {
    locale: string
  }
}

export default async function RootLayout({ children, params }: RootLayoutProps) {
  const { locale } = params
  const language = await getLanguageByCode(locale || 'en')
  
  // Load messages
  const messages = {
    en: require('@/messages/en.json'),
    ar: require('@/messages/ar.json'),
  }

  return (
    <html lang={locale || 'en'} dir={language?.direction || 'ltr'}>
      <body className={`${inter.variable} ${notoSansArabic.variable}`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <LanguageProvider initialLanguage={language} messages={messages}>
            <Header />
            <main>{children}</main>
            <Footer />
            <Toaster />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}

// Generate static params for all languages
export async function generateStaticParams() {
  const languages = await getLanguages()
  return languages.map((lang) => ({
    locale: lang.code,
  }))
}