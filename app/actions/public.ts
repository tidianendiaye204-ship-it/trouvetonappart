'use server'

import { createClient } from '@/lib/supabase/server'
import { MotifSignalement } from '@/types'

export async function signalerBien(bienId: string, motif: MotifSignalement, description: string, turnstileToken: string) {
  try {
    // 1. Vérification Rate Limit (Max 3 signalements par heure)
    const { checkRateLimit } = await import('@/lib/security')
    const isAllowed = await checkRateLimit('signaler_bien', 3, 3600)
    if (!isAllowed) {
      return { success: false, error: 'Trop de requêtes. Veuillez réessayer plus tard.' }
    }

    // 2. Vérification Turnstile (Captcha)
    const secretKey = process.env.TURNSTILE_SECRET_KEY
    if (secretKey && turnstileToken) {
      const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `secret=${secretKey}&response=${turnstileToken}`,
      })
      const data = await res.json()
      if (!data.success) {
        return { success: false, error: 'La validation de sécurité a échoué.' }
      }
    } else {
      return { success: false, error: 'Token de sécurité manquant.' }
    }

    const supabase = await createClient()
    
    // On essaie de récupérer l'utilisateur connecté s'il y en a un
    const { data: { user } } = await supabase.auth.getUser()

    // Insertion du signalement
    const { error: insertError } = await supabase
      .from('signalements')
      .insert({
        bien_id: bienId,
        profil_id: user?.id || null, // Autorisé à être null pour les visiteurs non connectés
        motif,
        description,
        statut: 'nouveau'
      })

    if (insertError) throw insertError

    // 3. Logique d'Auto-Blocage (Si >= 3 signalements "nouveau" ou "traite" avec sanction)
    // On compte le nombre total de signalements non rejetés
    const { count } = await supabase
      .from('signalements')
      .select('*', { count: 'exact', head: true })
      .eq('bien_id', bienId)
      .neq('statut', 'rejete')

    if (count !== null && count >= 3) {
      // Blocage automatique du bien
      await supabase
        .from('biens')
        .update({ statut_moderation: 'suspendu' })
        .eq('id', bienId)
    }

    return { success: true }
  } catch (err: any) {
    console.error('Erreur lors du signalement:', err)
    return { success: false, error: 'Une erreur est survenue lors de l\'envoi du signalement.' }
  }
}
