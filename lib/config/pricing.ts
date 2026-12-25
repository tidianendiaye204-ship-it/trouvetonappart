export type PlanName = 'gratuit' | 'solo' | 'pro' | 'business'

export type FeatureName =
  | 'crm_basique'
  | 'dossier_locataire'
  | 'automatisation'
  | 'paiement_en_ligne'
  | 'sponsoring_inclus'
  | 'marque_blanche'

export interface PlanDetails {
  name: PlanName
  displayName: string
  priceMonthly: number
  priceYearly: number
  maxBiens: number
  features: FeatureName[]
}

/**
 * Interrupteur global du mode gratuit.
 * Tant que APP_FREE_MODE = true :
 *  - Tous les propriétaires peuvent publier et gérer un nombre illimité de biens gratuitement.
 *  - Tous les outils (quittances, rappels WhatsApp, CRM, gestion locative) sont débloqués.
 * Quand vous serez prêt à activer les abonnements payants, passez simplement cette valeur à `false`.
 */
export const APP_FREE_MODE = true

export const PLANS: Record<PlanName, PlanDetails> = {
  gratuit: {
    name: 'gratuit',
    displayName: 'Gratuit (3 biens)',
    priceMonthly: 0,
    priceYearly: 0,
    maxBiens: 3,
    features: ['crm_basique'],
  },
  solo: {
    name: 'solo',
    displayName: 'Propriétaire (10 biens)',
    priceMonthly: 15000,
    priceYearly: 150000,
    maxBiens: 10,
    features: ['crm_basique', 'dossier_locataire'],
  },
  pro: {
    name: 'pro',
    displayName: 'Agence Pro (50 biens)',
    priceMonthly: 35000,
    priceYearly: 350000,
    maxBiens: 50,
    features: [
      'crm_basique',
      'dossier_locataire',
      'automatisation',
      'paiement_en_ligne',
      'sponsoring_inclus',
    ],
  },
  business: {
    name: 'business',
    displayName: 'Grande Agence (Illimité)',
    priceMonthly: 90000,
    priceYearly: 900000,
    maxBiens: -1, // Illimité
    features: [
      'crm_basique',
      'dossier_locataire',
      'automatisation',
      'paiement_en_ligne',
      'sponsoring_inclus',
      'marque_blanche',
    ],
  },
}

export function getPlanDetails(planName?: string | null): PlanDetails {
  if (planName && planName in PLANS) {
    return PLANS[planName as PlanName]
  }
  return PLANS.gratuit
}

/**
 * Vérifie si le plan possède une fonctionnalité spécifique.
 * En mode gratuit (APP_FREE_MODE), toutes les fonctionnalités sont ouvertes à tous.
 */
export function hasFeature(planName: PlanName, feature: FeatureName): boolean {
  if (APP_FREE_MODE) return true
  const plan = getPlanDetails(planName)
  return plan.features.includes(feature)
}

/**
 * Vérifie si le propriétaire a atteint la limite de biens pour son plan.
 * En mode gratuit (APP_FREE_MODE), aucune limite n'est appliquée.
 */
export function canAddBien(planName?: string | null, currentCount: number = 0): boolean {
  if (APP_FREE_MODE) return true
  const plan = getPlanDetails(planName)
  if (plan.maxBiens === -1) return true
  return currentCount < plan.maxBiens
}
