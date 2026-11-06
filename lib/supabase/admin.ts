import { createClient } from '@supabase/supabase-js'

/**
 * Client Supabase avec droits d'administration (Service Role Key).
 * Contourne le RLS.
 * NE DOIT ÊTRE UTILISÉ QUE CÔTÉ SERVEUR (API Routes / Server Actions sécurisées).
 */
export function createAdminClient() {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_URL.startsWith('http') &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('votre-projet.supabase.co')
      ? process.env.NEXT_PUBLIC_SUPABASE_URL
      : 'https://placeholder-project.supabase.co'

  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY.includes('votre_cle_service_role')
      ? process.env.SUPABASE_SERVICE_ROLE_KEY
      : 'placeholder-service-role-key'

  return createClient(
    supabaseUrl,
    serviceRoleKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    }
  )
}
