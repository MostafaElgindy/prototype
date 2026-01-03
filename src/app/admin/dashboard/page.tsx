'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { StatsOverview } from '@/components/admin/stats-overview'
import { RecentActivity } from '@/components/admin/recent-activity'
import { QuickActions } from '@/components/admin/quick-actions'
import { ContentOverview } from '@/components/admin/content-overview'
import { useLanguage } from '@/hooks/use-language'

export default function AdminDashboardPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error || !session) {
          router.push('/admin/login')
          return
        }

        // Check if user is admin
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role, is_active')
          .eq('id', session.user.id)
          .single()

        if (profileError || !profile || profile.role !== 'admin' || !profile.is_active) {
          await supabase.auth.signOut()
          router.push('/admin/login')
          return
        }

        setIsLoading(false)
      } catch (error) {
        console.error('Auth check error:', error)
        router.push('/admin/login')
      }
    }

    checkSession()
  }, [router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{t('dashboard')}</h1>
        <p className="text-muted-foreground">
          {t('overview')}
        </p>
      </div>

      <div className="space-y-8">
        <StatsOverview />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ContentOverview />
          <RecentActivity />
        </div>

        <QuickActions />
      </div>
    </div>
  )
}