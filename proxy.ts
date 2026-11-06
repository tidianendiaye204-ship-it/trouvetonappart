import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
    let response = NextResponse.next({ request })

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    // Si les variables Supabase ne sont pas encore configurées dans .env.local,
    // on laisse passer la requête sans planter le serveur.
    if (
        !supabaseUrl ||
        !supabaseAnonKey ||
        !supabaseUrl.startsWith('http') ||
        supabaseUrl.includes('votre_url_supabase') ||
        supabaseUrl.includes('votre-projet.supabase.co') ||
        supabaseAnonKey.includes('votre_cle_anon')
    ) {
        return response
    }

    const supabase = createServerClient(
        supabaseUrl,
        supabaseAnonKey,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
                    response = NextResponse.next({ request })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    // IMPORTANT : ce getUser() est ce qui rafraîchit le cookie de session.
    // Sans cet appel, la session peut sembler "perdue" côté serveur — ne pas le supprimer.
    // Note: proxy.ts n'effectue AUCUNE redirection de rôle. C'est le rôle des Layouts.
    try {
        await supabase.auth.getUser()
    } catch {
        // Ignorer les erreurs réseau en mode hors-ligne ou clés de test
    }

    return response
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
