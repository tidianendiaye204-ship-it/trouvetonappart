'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/lib/security'
import type { StatutBien } from '@/types'

/**
 * Change rapidement l'état d'un bien (Disponible, Réservé, Déjà Loué, Déjà Vendu) en 1 clic depuis Mes Annonces.
 */
export async function changerStatutRapideBien(id: string, nouveauStatut: StatutBien) {
    const user = await getCurrentUser()
    if (!user) return { success: false, error: 'Non autorisé' }

    const statutsAutorises: StatutBien[] = ['disponible', 'reserve', 'loue', 'vendu']
    if (!statutsAutorises.includes(nouveauStatut)) {
        return { success: false, error: 'Statut invalide.' }
    }

    const supabase = await createClient()
    const updatePayload: Record<string, unknown> = {
        statut: nouveauStatut,
    }
    if (nouveauStatut === 'disponible') {
        updatePayload.availability_confirmed_at = new Date().toISOString()
    }

    const { error } = await supabase
        .from('biens')
        .update(updatePayload)
        .eq('id', id)
        .eq('proprietaire_id', user.id)

    if (error) {
        console.error('Erreur changerStatutRapideBien:', error)
        return { success: false, error: 'Impossible de mettre à jour le statut.' }
    }

    revalidatePath('/mes-annonces')
    revalidatePath(`/annonce/${id}`)
    revalidatePath(`/vitrine/${user.id}`)
    revalidatePath('/recherche')
    revalidatePath('/')

    return { success: true }
}

/**
 * Supprime un bien immobilier s'il appartient à l'utilisateur connecté.
 */
export async function supprimerBien(id: string) {
    const user = await getCurrentUser()
    if (!user) return { success: false, error: 'Non autorisé' }

    const supabase = await createClient()
    const { error } = await supabase
        .from('biens')
        .delete()
        .eq('id', id)
        .eq('proprietaire_id', user.id)

    if (error) {
        console.error("Erreur suppression:", error)
        if (error.code === '23503') {
            return { success: false, error: "Impossible de supprimer ce bien car il est lié à un bail ou des locataires existants." }
        }
        return { success: false, error: "Erreur lors de la suppression." }
    }

    revalidatePath('/mes-annonces')
    return { success: true }
}

/**
 * Supprime un locataire s'il appartient à l'utilisateur connecté.
 */
export async function supprimerLocataire(id: string) {
    const user = await getCurrentUser()
    if (!user) return { success: false, error: 'Non autorisé' }

    const supabase = await createClient()
    const { error } = await supabase
        .from('locataires')
        .delete()
        .eq('id', id)
        .eq('proprietaire_id', user.id)

    if (error) {
        console.error("Erreur suppression locataire:", error)
        if (error.code === '23503') {
            return { success: false, error: "Impossible de supprimer ce locataire car il est lié à un bail." }
        }
        return { success: false, error: "Erreur lors de la suppression." }
    }

    revalidatePath('/locataires')
    revalidatePath('/mes-annonces')
    return { success: true }
}

/**
 * Supprime un bail en vérifiant d'abord que le bien lié appartient à l'utilisateur.
 * CORRECTION SÉCURITÉ : Avant, n'importe qui pouvait supprimer n'importe quel bail avec son ID.
 */
export async function supprimerBail(id: string) {
    const user = await getCurrentUser()
    if (!user) return { success: false, error: 'Non autorisé' }

    const supabase = await createClient()

    // 1. Vérifier que le bail appartient à un bien du propriétaire connecté
    const { data: bail, error: fetchError } = await supabase
        .from('baux')
        .select('bien_id, biens(proprietaire_id)')
        .eq('id', id)
        .single()

    if (fetchError || !bail) {
        return { success: false, error: "Bail introuvable." }
    }

    // @ts-expect-error Types Supabase imbriqués
    if (bail.biens?.proprietaire_id !== user.id) {
        return { success: false, error: "Non autorisé à supprimer ce bail." }
    }

    // 2. Supprimer le bail (qui supprimera les paiements en cascade)
    const { error: deleteError } = await supabase
        .from('baux')
        .delete()
        .eq('id', id)

    if (deleteError) {
        console.error("Erreur suppression bail:", deleteError)
        return { success: false, error: "Erreur lors de la suppression du contrat." }
    }

    revalidatePath('/baux')
    revalidatePath('/mes-annonces') 
    return { success: true }
}
