import { createBrowserClient } from '@supabase/ssr'

export function isSupabaseConfigured(): boolean {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    return Boolean(
        url &&
        key &&
        url.startsWith('http') &&
        !url.includes('votre-projet.supabase.co') &&
        !url.includes('placeholder-project.supabase.co') &&
        key !== 'votre_cle_anon' &&
        key !== 'votre_cle_anon_publique' &&
        key !== 'placeholder-anon-key'
    )
}

export function createClient() {
    const supabaseUrl = isSupabaseConfigured()
        ? process.env.NEXT_PUBLIC_SUPABASE_URL!
        : 'https://placeholder-project.supabase.co'

    const supabaseAnonKey = isSupabaseConfigured()
        ? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        : 'placeholder-anon-key'

    return createBrowserClient(
        supabaseUrl,
        supabaseAnonKey
    )
}