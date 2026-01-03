import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

interface AdminUser {
  id: string
  email: string
  role: 'admin' | 'user'
  is_active: boolean
}

export function useAdmin() {
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        
        if (sessionError || !session) {
          router.push('/admin/login')
          return
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('id, email, role, is_active')
          .eq('id', session.user.id)
          .single()

        if (profileError || !profile || profile.role !== 'admin' || !profile.is_active) {
          await supabase.auth.signOut()
          router.push('/admin/login')
          return
        }

        setAdmin(profile as AdminUser)
      } catch (error) {
        console.error('Admin check error:', error)
        router.push('/admin/login')
      } finally {
        setLoading(false)
      }
    }

    checkAdmin()
  }, [router])

  const logout = async () => {
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  return { admin, loading, logout }
}

export function useRequireAdmin() {
  const { admin, loading } = useAdmin()
  
  if (loading) {
    return { loading: true, isAdmin: false }
  }

  return { loading: false, isAdmin: !!admin }
}