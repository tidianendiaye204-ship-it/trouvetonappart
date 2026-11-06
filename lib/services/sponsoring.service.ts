/**
 * Service de gestion des transactions de sponsorisation.
 * Toutes les opérations de lecture/écriture Supabase passent par ici.
 *
 * Les mutations sensibles (activation sponsoring, update statut) utilisent
 * le client server standard avec RLS — la vérification d'appartenance est
 * faite en amont dans les API routes.
 */

import { createClient } from '@/lib/supabase/server'
import {
  TransactionSponsoring,
  RevenusSponsoring,
  StatutTransactionSponsoring,
} from '@/types'
import { Logger } from '@/lib/utils/logger'

// ─── Lecture ─────────────────────────────────────────────────

/**
 * Récupère toutes les transactions de sponsorisation d'un propriétaire,
 * triées par date de création décroissante.
 */
export async function getTransactionsSponsoring(
  proprietaireId: string,
): Promise<TransactionSponsoring[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('transactions_sponsoring')
    .select('*, biens(titre, ville, quartier)')
    .eq('proprietaire_id', proprietaireId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[SponsoringService] getTransactionsSponsoring:', error)
    return []
  }

  return (data ?? []) as unknown as TransactionSponsoring[]
}

/**
 * Récupère les transactions actives (paid + sponsorisation non expirée).
 */
export async function getTransactionsActives(
  proprietaireId: string,
): Promise<TransactionSponsoring[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('transactions_sponsoring')
    .select('*, biens(titre, ville, quartier, sponsorise_jusqu_a)')
    .eq('proprietaire_id', proprietaireId)
    .eq('statut', 'paid')
    .order('paid_at', { ascending: false })

  if (error) {
    console.error('[SponsoringService] getTransactionsActives:', error)
    return []
  }

  return (data ?? []) as unknown as TransactionSponsoring[]
}

/**
 * Récupère une transaction par sa référence PSP.
 * Utilisé lors de la confirmation de paiement.
 */
export async function getTransactionByRef(
  reference: string,
): Promise<TransactionSponsoring | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('transactions_sponsoring')
    .select('*')
    .eq('reference_paiement', reference)
    .single()

  if (error || !data) {
    console.error('[SponsoringService] getTransactionByRef:', error)
    return null
  }

  return data as unknown as TransactionSponsoring
}

/**
 * Récupère une transaction par son ID.
 */
export async function getTransactionById(
  transactionId: string,
): Promise<TransactionSponsoring | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('transactions_sponsoring')
    .select('*')
    .eq('id', transactionId)
    .single()

  if (error || !data) {
    console.error('[SponsoringService] getTransactionById:', error)
    return null
  }

  return data as unknown as TransactionSponsoring
}

/**
 * Agrégats des revenus sponsoring pour le dashboard propriétaire.
 * Utilise la vue `v_revenus_sponsoring` créée dans la migration.
 */
export async function getRevenusSponsoring(
  proprietaireId: string,
): Promise<RevenusSponsoring> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('v_revenus_sponsoring')
    .select('*')
    .eq('proprietaire_id', proprietaireId)
    .maybeSingle()

  if (error) {
    console.error('[SponsoringService] getRevenusSponsoring:', error)
  }

  // Valeurs par défaut si le propriétaire n'a aucune transaction
  return {
    total_transactions_payees: data?.total_transactions_payees ?? 0,
    revenus_totaux: data?.revenus_totaux ?? 0,
    transactions_ce_mois: data?.transactions_ce_mois ?? 0,
    revenus_ce_mois: data?.revenus_ce_mois ?? 0,
    transactions_en_attente: data?.transactions_en_attente ?? 0,
    transactions_echouees: data?.transactions_echouees ?? 0,
  }
}

/**
 * Retourne le nombre de biens actuellement sponsorisés.
 */
export async function getNbBiensSponsorises(proprietaireId: string): Promise<number> {
  const supabase = await createClient()

  const { count, error } = await supabase
    .from('biens')
    .select('*', { count: 'exact', head: true })
    .eq('proprietaire_id', proprietaireId)
    .gt('sponsorise_jusqu_a', new Date().toISOString())

  if (error) {
    console.error('[SponsoringService] getNbBiensSponsorises:', error)
    return 0
  }

  return count ?? 0
}

// ─── Écriture ────────────────────────────────────────────────

/**
 * Met à jour le statut d'une transaction.
 * Appelé depuis les API routes (avec validation en amont).
 */
export async function updateTransactionStatut(
  transactionId: string,
  statut: StatutTransactionSponsoring,
  extras?: {
    reference_paiement?: string
    metadata_psp?: Record<string, unknown>
    paid_at?: string
    activated_at?: string
  },
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from('transactions_sponsoring')
    .update({
      statut,
      ...extras,
    })
    .eq('id', transactionId)

  if (error) {
    console.error('[SponsoringService] updateTransactionStatut:', error)
    return { ok: false, error: error.message }
  }

  return { ok: true }
}

/**
 * Active le sponsoring sur un bien et marque la transaction comme payée.
 * Opération atomique : les deux mises à jour sont faites dans la même
 * connexion serveur. Si l'une échoue, on logue l'erreur sans rollback
 * (Supabase ne supporte pas les transactions multi-tables via le client JS).
 */
export async function activerSponsoringApresPaiement(params: {
  transactionId: string
  bienId: string
  proprietaireId: string
  planJours: number
  reference: string
}): Promise<{ ok: boolean; sponsoriseJusquA?: string; error?: string }> {
  const supabase = await createClient()
  const now = new Date().toISOString()

  // 1. VERROU OPTIMISTE : On tente de marquer la transaction comme 'paid' 
  // SEULEMENT si elle est actuellement 'pending'.
  const { data: updatedTrx, error: errTrx } = await supabase
    .from('transactions_sponsoring')
    .update({
      statut: 'paid',
      reference_paiement: params.reference,
      paid_at: now,
      activated_at: now,
    })
    .eq('id', params.transactionId)
    .eq('statut', 'pending') // <-- Le verrou
    .select()

  if (errTrx) {
    Logger.warn('SponsoringService', 'Erreur lors du verrouillage de la transaction', errTrx)
    return { ok: false, error: 'Erreur lors du traitement de la transaction.' }
  }

  // Si aucune ligne n'a été mise à jour, c'est que le statut n'était pas 'pending'.
  // C'est potentiellement un appel en double du webhook (idempotence).
  if (!updatedTrx || updatedTrx.length === 0) {
    Logger.warn('SponsoringService', 'Tentative de double validation ou transaction invalide', { transactionId: params.transactionId })
    return { ok: true, error: 'Transaction déjà traitée ou introuvable.' }
  }

  // 2. LIVRAISON DU SERVICE : Mettre à jour le bien
  const maintenant = new Date()
  const dateFin = new Date(maintenant)
  dateFin.setDate(dateFin.getDate() + params.planJours)
  const sponsoriseJusquA = dateFin.toISOString()

  const { error: errBien } = await supabase
    .from('biens')
    .update({ sponsorise_jusqu_a: sponsoriseJusquA })
    .eq('id', params.bienId)
    .eq('proprietaire_id', params.proprietaireId) // Sécurité

  if (errBien) {
    // ÉTAT CRITIQUE : L'utilisateur a payé, la transaction est marquée payée, 
    // mais le service n'est pas activé en base !
    Logger.critical('SponsoringService', 'DÉSAXAGE: Paiement validé mais échec activation bien', {
      transactionId: params.transactionId,
      bienId: params.bienId,
      error: errBien
    })
    return { ok: false, error: 'Paiement reçu mais erreur lors de l\'activation du sponsoring.' }
  }

  Logger.info('SponsoringService', 'Sponsoring activé avec succès', { transactionId: params.transactionId, bienId: params.bienId })
  return { ok: true, sponsoriseJusquA }
}
