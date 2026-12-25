'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import { StatutCompte, StatutModeration, StatutSignalement } from '@/types'

// Helper pour vérifier l'admin en Server Action
import type { SupabaseClient } from '@supabase/supabase-js'

async function assertAdmin(supabase: SupabaseClient): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non authentifié')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, statut_compte')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin' || profile.statut_compte !== 'actif') {
    throw new Error('Non autorisé')
  }

  return user.id
}

// Helper pour journaliser les actions admin
async function logAdminAction(supabase: SupabaseClient, adminId: string, action: string, cibleId: string | null, details: Record<string, unknown> = {}) {
  await supabase.from('admin_logs').insert({
    admin_id: adminId,
    action,
    cible_id: cibleId,
    details
  })
}

export async function changerStatutCompte(userId: string, nouveauStatut: StatutCompte) {
  try {
    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)

    const { error } = await supabase
      .from('profiles')
      .update({ statut_compte: nouveauStatut })
      .eq('id', userId)

    if (error) throw error

    await logAdminAction(supabase, adminId, 'changer_statut_compte', userId, { nouveauStatut })
    revalidatePath('/admin/utilisateurs')
    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur changerStatutCompte:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function modererBien(bienId: string, nouveauStatut: StatutModeration, raison?: string) {
  try {
    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)

    const { error } = await supabase
      .from('biens')
      .update({ statut_moderation: nouveauStatut })
      .eq('id', bienId)

    if (error) throw error

    await logAdminAction(supabase, adminId, 'moderer_bien', bienId, { nouveauStatut, raison })
    
    // Invalider les caches concernés
    revalidatePath('/admin/annonces')
    revalidatePath(`/annonce/${bienId}`)
    revalidatePath('/recherche')
    
    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur modererBien:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function modererBiensGroupes(bienIds: string[], nouveauStatut: StatutModeration, raison?: string) {
  try {
    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)

    const { error } = await supabase
      .from('biens')
      .update({ statut_moderation: nouveauStatut })
      .in('id', bienIds)

    if (error) throw error

    await logAdminAction(supabase, adminId, 'moderer_biens_groupes', null, { bienIds, nouveauStatut, raison })
    
    revalidatePath('/admin/annonces')
    revalidatePath('/recherche')
    
    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur modererBiensGroupes:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function traiterSignalement(signalementId: string, nouveauStatut: StatutSignalement) {
  try {
    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)

    const { error } = await supabase
      .from('signalements')
      .update({ statut: nouveauStatut })
      .eq('id', signalementId)

    if (error) throw error

    await logAdminAction(supabase, adminId, 'traiter_signalement', signalementId, { nouveauStatut })
    revalidatePath('/admin/signalements')
    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur traiterSignalement:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function changerRole(userId: string, nouveauRole: 'proprietaire' | 'chercheur' | 'admin') {
  try {
    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)

    // Un admin ne peut pas enlever le rôle admin au seul admin existant, mais pour simplifier ici on autorise
    const { error } = await supabase
      .from('profiles')
      .update({ role: nouveauRole })
      .eq('id', userId)

    if (error) throw error

    await logAdminAction(supabase, adminId, 'changer_role', userId, { nouveauRole })
    revalidatePath('/admin/utilisateurs')
    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur changerRole:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function changerPlanUtilisateur(userId: string, nouveauPlan: string) {
  try {
    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)

    const estGratuit = nouveauPlan === 'gratuit'

    const { error } = await supabase
      .from('profiles')
      .update({ 
        plan_nom: nouveauPlan,
        abonnement_actif: !estGratuit // Si c'est autre chose que gratuit, on l'active
      })
      .eq('id', userId)

    if (error) throw error

    await logAdminAction(supabase, adminId, 'changer_plan', userId, { nouveauPlan })
    revalidatePath('/admin/utilisateurs')
    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur changerPlanUtilisateur:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function sponsoriserBienManuel(bienId: string, jours: number) {
  try {
    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)

    // Si jours <= 0, on retire la mise en 1ère page
    if (jours <= 0) {
      const { error } = await supabase
        .from('biens')
        .update({ sponsorise_jusqu_a: null })
        .eq('id', bienId)

      if (error) throw error

      await logAdminAction(supabase, adminId, 'retirer_sponsoring_manuel', bienId, {})
      revalidatePath('/admin/annonces')
      revalidatePath('/recherche')
      revalidatePath('/')
      return { success: true, nouvelleDate: null }
    }
    
    // Récupérer le bien pour voir sa date de fin de sponsorisation actuelle
    const { data: bien, error: bienError } = await supabase
      .from('biens')
      .select('sponsorise_jusqu_a')
      .eq('id', bienId)
      .single()

    if (bienError) throw bienError

    let nouvelleDate = new Date()
    // Si déjà sponsorisé et que la date n'est pas passée, on prolonge à partir de cette date
    if (bien?.sponsorise_jusqu_a && new Date(bien.sponsorise_jusqu_a) > nouvelleDate) {
      nouvelleDate = new Date(bien.sponsorise_jusqu_a)
    }
    
    // Ajouter les jours
    nouvelleDate.setDate(nouvelleDate.getDate() + jours)

    // En même temps, on s'assure que l'annonce est bien publiée et validée pour apparaître en 1ère page
    const { error } = await supabase
      .from('biens')
      .update({
        sponsorise_jusqu_a: nouvelleDate.toISOString(),
        publie: true,
        statut_moderation: 'valide'
      })
      .eq('id', bienId)

    if (error) throw error

    await logAdminAction(supabase, adminId, 'sponsorise_manuel', bienId, { jours, nouvelleDate: nouvelleDate.toISOString() })
    revalidatePath('/admin/annonces')
    revalidatePath('/recherche')
    revalidatePath('/')
    
    return { success: true, nouvelleDate: nouvelleDate.toISOString() }
  } catch (err: unknown) {
    console.error('Erreur sponsoriserBienManuel:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function reinitialiserMotDePasseUtilisateur(userId: string, nouveauMotDePasse: string) {
  try {
    if (!nouveauMotDePasse || nouveauMotDePasse.length < 6) {
      return { success: false, error: 'Le mot de passe doit contenir au moins 6 caractères.' }
    }

    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)

    const supabaseAdmin = createAdminClient()
    const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      password: nouveauMotDePasse,
    })

    if (error) throw error

    await logAdminAction(supabase, adminId, 'reinitialiser_mot_de_passe', userId, {})
    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur reinitialiserMotDePasseUtilisateur:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function attribuerBienProprietaire(bienId: string, nouveauProprietaireId: string) {
  try {
    if (!bienId || !nouveauProprietaireId) {
      return { success: false, error: 'Identifiant du bien ou du propriétaire manquant.' }
    }

    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)

    let dbClient: SupabaseClient = supabase
    try {
      if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
        dbClient = createAdminClient()
      }
    } catch {
      dbClient = supabase
    }

    const { data: targetProfile, error: profError } = await dbClient
      .from('profiles')
      .select('id, nom, telephone, is_verified')
      .eq('id', nouveauProprietaireId)
      .single()

    if (profError || !targetProfile) {
      return { success: false, error: 'Propriétaire cible introuvable.' }
    }

    const { error } = await dbClient
      .from('biens')
      .update({ proprietaire_id: nouveauProprietaireId })
      .eq('id', bienId)

    if (error) throw error

    await logAdminAction(supabase, adminId, 'attribuer_bien_proprietaire', bienId, {
      nouveauProprietaireId,
      nomProprietaire: targetProfile.nom,
    })

    revalidatePath('/admin/annonces')
    revalidatePath('/mes-annonces')
    revalidatePath(`/annonce/${bienId}`)
    revalidatePath('/recherche')

    return {
      success: true,
      proprietaire: {
        nom: targetProfile.nom,
        telephone: targetProfile.telephone,
        is_verified: targetProfile.is_verified,
      },
    }
  } catch (err: unknown) {
    console.error('Erreur attribuerBienProprietaire:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

function getPrivilegedDbClient(fallback: SupabaseClient): SupabaseClient {
  try {
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return createAdminClient()
    }
  } catch {
    // Fallback to authenticated session client
  }
  return fallback
}

export async function supprimerBienAdmin(bienId: string) {
  try {
    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)
    const db = getPrivilegedDbClient(supabase)

    const { data: targetBien } = await db
      .from('biens')
      .select('titre, proprietaire_id')
      .eq('id', bienId)
      .single()

    await db.from('biens_images').delete().eq('bien_id', bienId)

    const { error } = await db.from('biens').delete().eq('id', bienId)

    if (error) {
      if (error.code === '23503') {
        return {
          success: false,
          error:
            'Impossible de supprimer cette annonce car un contrat de location (bail) actif y est rattaché. Supprimez d’abord le bail concerné.',
        }
      }
      throw error
    }

    await logAdminAction(supabase, adminId, 'supprimer_bien_admin', bienId, {
      titre: targetBien?.titre || '',
      proprietaire_id: targetBien?.proprietaire_id || null,
    })

    revalidatePath('/admin/annonces')
    revalidatePath('/mes-annonces')
    revalidatePath('/recherche')
    revalidatePath('/')

    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur supprimerBienAdmin:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function supprimerBiensGroupesAdmin(bienIds: string[]) {
  try {
    if (!bienIds || bienIds.length === 0) {
      return { success: false, error: 'Aucune annonce sélectionnée.' }
    }

    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)
    const db = getPrivilegedDbClient(supabase)

    await db.from('biens_images').delete().in('bien_id', bienIds)

    const { error } = await db.from('biens').delete().in('id', bienIds)
    if (error) {
      if (error.code === '23503') {
        return {
          success: false,
          error:
            'Certaines annonces sélectionnées sont liées à un contrat de location (bail) et ne peuvent pas être supprimées directement.',
        }
      }
      throw error
    }

    await logAdminAction(supabase, adminId, 'supprimer_biens_groupes_admin', null, { bienIds })

    revalidatePath('/admin/annonces')
    revalidatePath('/mes-annonces')
    revalidatePath('/recherche')
    revalidatePath('/')

    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur supprimerBiensGroupesAdmin:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function modifierBienAdmin(bienId: string, payload: Record<string, unknown>) {
  try {
    const supabase = await createClient()
    const adminId = await assertAdmin(supabase)
    const db = getPrivilegedDbClient(supabase)

    const { error } = await db.from('biens').update(payload).eq('id', bienId)
    if (error) throw error

    await logAdminAction(supabase, adminId, 'modifier_bien_admin', bienId, {
      titre: payload.titre,
    })

    revalidatePath('/admin/annonces')
    revalidatePath('/mes-annonces')
    revalidatePath(`/annonce/${bienId}`)
    revalidatePath('/recherche')
    revalidatePath('/')

    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur modifierBienAdmin:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function supprimerImageBienAdmin(imageId: string) {
  try {
    const supabase = await createClient()
    await assertAdmin(supabase)
    const db = getPrivilegedDbClient(supabase)

    const { error } = await db.from('biens_images').delete().eq('id', imageId)
    if (error) throw error

    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur supprimerImageBienAdmin:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function ajouterImageBienAdmin(bienId: string, url: string, ordre: number) {
  try {
    const supabase = await createClient()
    await assertAdmin(supabase)
    const db = getPrivilegedDbClient(supabase)

    const { error } = await db.from('biens_images').insert({
      bien_id: bienId,
      url,
      ordre,
    })
    if (error) throw error

    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur ajouterImageBienAdmin:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export async function reordonnerImagesBienAdmin(items: { id: string; ordre: number }[]) {
  try {
    const supabase = await createClient()
    await assertAdmin(supabase)
    const db = getPrivilegedDbClient(supabase)

    await Promise.all(
      items.map((item) => db.from('biens_images').update({ ordre: item.ordre }).eq('id', item.id))
    )

    return { success: true }
  } catch (err: unknown) {
    console.error('Erreur reordonnerImagesBienAdmin:', err)
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}
