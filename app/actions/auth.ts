'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { normalizeSenegalPhone, PHONE_EMAIL_DOMAIN } from '@/lib/utils/phone'

/**
 * Recherche l'adresse email associée à un numéro de téléphone sénégalais.
 * - Si un profil existant possède ce numéro dans `profiles.telephone`, récupère son vrai email dans `auth.users`.
 * - Sinon, retourne l'email interne déterministe (`221XXXXXXXXX@tel.trouvetonappart.sn`).
 */
export async function resolvePhoneLoginEmail(phoneInput: string): Promise<{
  email: string
  hasRealEmail: boolean
  displayPhone: string
  waNumber: string
  isValidPhone: boolean
}> {
  const normalized = normalizeSenegalPhone(phoneInput)

  if (!normalized.isValid) {
    return {
      email: normalized.syntheticEmail,
      hasRealEmail: false,
      displayPhone: normalized.display,
      waNumber: normalized.waNumber,
      isValidPhone: false,
    }
  }

  try {
    // Si la clé service_role est configurée, on vérifie si un compte existant a ce numéro dans `profiles`
    const hasAdminKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes('votre_cle_service_role') &&
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('votre-projet.supabase.co')

    if (hasAdminKey) {
      const supabaseAdmin = createAdminClient()
      const d9 = normalized.digits9
      const spaced = `${d9.slice(0, 2)} ${d9.slice(2, 5)} ${d9.slice(5, 7)} ${d9.slice(7, 9)}`

      const { data: profiles } = await supabaseAdmin
        .from('profiles')
        .select('id, telephone')
        .or(`telephone.ilike.%${d9}%,telephone.ilike.%${spaced}%`)
        .limit(1)

      if (profiles && profiles.length > 0) {
        const { data: userData } = await supabaseAdmin.auth.admin.getUserById(profiles[0].id)
        if (userData?.user?.email) {
          const userEmail = userData.user.email
          const isReal = !userEmail.endsWith(`@${PHONE_EMAIL_DOMAIN}`)
          return {
            email: userEmail,
            hasRealEmail: isReal,
            displayPhone: normalized.display,
            waNumber: normalized.waNumber,
            isValidPhone: true,
          }
        }
      }
    }
  } catch (err) {
    console.error('Erreur lors de la résolution du numéro de téléphone:', err)
  }

  return {
    email: normalized.syntheticEmail,
    hasRealEmail: false,
    displayPhone: normalized.display,
    waNumber: normalized.waNumber,
    isValidPhone: true,
  }
}

