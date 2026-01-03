import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

export const supabase = createClientComponentClient<Database>()

export const createAdminClient = () => {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}

export const createServerClient = (cookieStore: any) => {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        storageKey: 'supabase.auth.token',
        storage: {
          getItem: (key: string) => cookieStore.get(key)?.value,
          setItem: (key: string, value: string) => cookieStore.set({ name: key, value, httpOnly: true, secure: true }),
          removeItem: (key: string) => cookieStore.set({ name: key, value: '', maxAge: -1 }),
        },
      },
    }
  )
}