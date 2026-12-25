'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkRateLimit, sanitizeText } from '@/lib/security'
import { normalizeSenegalPhone } from '@/lib/utils/phone'
import type { Transaction, TypeBien } from '@/types'

const SUJET_MARQUEUR = '[DEMANDE_RECHERCHE]'

export type DemandeRecherchePublique = {
  id: string
  prenomNom: string
  transaction: Transaction
  typeBien: TypeBien
  zone: string
  budgetMax: number
  precision: string
  createdAt: string
  telephoneComplet: string | null
  telephoneMasque: string
  estExemple?: boolean
}

const EXEMPLES_DEMANDES: Omit<DemandeRecherchePublique, 'telephoneComplet'>[] = [
  {
    id: 'exemple-demande-1',
    prenomNom: 'Aissatou F.',
    transaction: 'location',
    typeBien: 'appartement',
    zone: 'Sacré-Cœur, Mermoz ou Ouakam (Dakar)',
    budgetMax: 200000,
    precision: '2 chambres + salon avec compteur Woyofal individuel',
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    telephoneMasque: '+221 77 ••• •• ••',
    estExemple: true,
  },
  {
    id: 'exemple-demande-2',
    prenomNom: 'Cheikh T.',
    transaction: 'location',
    typeBien: 'appartement',
    zone: 'Parcelles Assainies ou Keur Massar',
    budgetMax: 95000,
    precision: 'Chambre-salon ou F2 propre proche route principale',
    createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    telephoneMasque: '+221 78 ••• •• ••',
    estExemple: true,
  },
  {
    id: 'exemple-demande-3',
    prenomNom: 'Moussa D.',
    transaction: 'location',
    typeBien: 'maison',
    zone: 'Thiès (Hersent / Mbour 1)',
    budgetMax: 160000,
    precision: 'Maison familiale 3 chambres avec cour',
    createdAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    telephoneMasque: '+221 77 ••• •• ••',
    estExemple: true,
  },
  {
    id: 'exemple-demande-4',
    prenomNom: 'Mariama S.',
    transaction: 'vente',
    typeBien: 'terrain',
    zone: 'Diamniadio, Rufisque ou Mbour',
    budgetMax: 12000000,
    precision: 'Terrain 150 à 200 m² avec Titre Foncier ou Bail',
    createdAt: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
    telephoneMasque: '+221 76 ••• •• ••',
    estExemple: true,
  },
]

function masquerTelephone(tel: string): string {
  const norm = normalizeSenegalPhone(tel)
  if (norm.isValid) {
    const prefix = norm.digits9.slice(0, 2)
    return `+221 ${prefix} ••• •• ••`
  }
  return '+221 77 ••• •• ••'
}

function serializeDemandePayload(data: {
  transaction: Transaction
  typeBien: TypeBien
  zone: string
  budgetMax: number
  precision: string
}): string {
  return [
    `OP:${data.transaction}`,
    `TYPE:${data.typeBien}`,
    `ZONE:${data.zone.replace(/\|/g, '/')}`,
    `BUDGET:${Math.round(data.budgetMax)}`,
    `NOTE:${(data.precision || '').replace(/\|/g, '/')}`,
  ].join(' | ')
}

function parseDemandePayload(raw: string): {
  transaction: Transaction
  typeBien: TypeBien
  zone: string
  budgetMax: number
  precision: string
} | null {
  if (!raw) return null
  const map: Record<string, string> = {}
  for (const seg of raw.split('|')) {
    const idx = seg.indexOf(':')
    if (idx !== -1) {
      const k = seg.slice(0, idx).trim().toUpperCase()
      const v = seg.slice(idx + 1).trim()
      map[k] = v
    }
  }
  if (!map.ZONE || !map.BUDGET) return null
  const transaction: Transaction = map.OP === 'vente' ? 'vente' : 'location'
  const typeBien: TypeBien =
    map.TYPE === 'maison' ? 'maison' : map.TYPE === 'terrain' ? 'terrain' : 'appartement'
  const budgetMax = Number(map.BUDGET) || 0

  return {
    transaction,
    typeBien,
    zone: map.ZONE,
    budgetMax,
    precision: map.NOTE || '',
  }
}

export async function publierDemandeRecherche(formData: FormData) {
  const allowed = await checkRateLimit('publier_demande_recherche', 3, 60)
  if (!allowed) {
    return { success: false, error: 'Veuillez patienter une minute avant un nouvel envoi.' }
  }

  const rawNom = (formData.get('prenomNom') as string) || ''
  const rawTel = (formData.get('telephone') as string) || ''
  const rawZone = (formData.get('zone') as string) || ''
  const rawBudget = (formData.get('budgetMax') as string) || ''
  const rawPrecision = (formData.get('precision') as string) || ''
  const rawTransaction = (formData.get('transaction') as string) || 'location'
  const rawType = (formData.get('typeBien') as string) || 'appartement'

  const prenomNom = sanitizeText(rawNom.trim())
  const zone = sanitizeText(rawZone.trim())
  const precision = sanitizeText(rawPrecision.trim())
  const budgetMax = Number(rawBudget)
  const normPhone = normalizeSenegalPhone(rawTel)

  if (!prenomNom || prenomNom.length < 2) {
    return { success: false, error: 'Indiquez votre prénom.' }
  }
  if (!normPhone.isValid) {
    return { success: false, error: 'Numéro sénégalais invalide (9 chiffres, ex: 77 123 45 67).' }
  }
  if (!zone || zone.length < 2) {
    return { success: false, error: 'Indiquez le quartier ou la ville recherchée.' }
  }
  if (!budgetMax || budgetMax < 10000) {
    return { success: false, error: 'Indiquez un budget valide en FCFA.' }
  }

  const transaction: Transaction = rawTransaction === 'vente' ? 'vente' : 'location'
  const typeBien: TypeBien =
    rawType === 'maison' ? 'maison' : rawType === 'terrain' ? 'terrain' : 'appartement'

  try {
    const db = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createAdminClient()
      : await createClient()
    const { error } = await db.from('messages_contact_site').insert([
      {
        nom: prenomNom.slice(0, 60),
        email: normPhone.international,
        sujet: SUJET_MARQUEUR,
        message: serializeDemandePayload({
          transaction,
          typeBien,
          zone: zone.slice(0, 90),
          budgetMax,
          precision: precision.slice(0, 160),
        }),
      },
    ])

    if (error) {
      console.error('Erreur insertion demande recherche:', error)
      return { success: false, error: "Impossible d'enregistrer la demande." }
    }

    revalidatePath('/recherches-locataires')
    revalidatePath('/')
    return { success: true }
  } catch (err) {
    console.error('Exception publierDemandeRecherche:', err)
    return { success: false, error: 'Service momentanément indisponible.' }
  }
}

export async function listerDemandesRecherche(limit = 24): Promise<{
  demandes: DemandeRecherchePublique[]
  estConnecte: boolean
  estAdmin: boolean
}> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let estAdmin = false
  if (user) {
    const { data: prof } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    estAdmin = prof?.role === 'admin'
  }

  const estConnecte = Boolean(user)
  const vraiesDemandes: DemandeRecherchePublique[] = []

  try {
    const db = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createAdminClient()
      : supabase
    const { data } = await db
      .from('messages_contact_site')
      .select('id, nom, email, message, created_at')
      .eq('sujet', SUJET_MARQUEUR)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (data) {
      for (const row of data) {
        const parsed = parseDemandePayload(row.message)
        if (!parsed) continue
        vraiesDemandes.push({
          id: row.id,
          prenomNom: row.nom,
          transaction: parsed.transaction,
          typeBien: parsed.typeBien,
          zone: parsed.zone,
          budgetMax: parsed.budgetMax,
          precision: parsed.precision,
          createdAt: row.created_at,
          telephoneComplet: estConnecte ? row.email : null,
          telephoneMasque: masquerTelephone(row.email),
          estExemple: false,
        })
      }
    }
  } catch (err) {
    console.error('Erreur lecture demandes recherche:', err)
  }

  const exemples: DemandeRecherchePublique[] =
    vraiesDemandes.length >= 8
      ? []
      : EXEMPLES_DEMANDES.map((ex) => ({
          ...ex,
          telephoneComplet: null,
        }))

  return {
    demandes: [...vraiesDemandes, ...exemples].slice(0, limit),
    estConnecte,
    estAdmin,
  }
}

export async function supprimerDemandeRechercheAdmin(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Non authentifié' }

  const { data: prof } = await supabase
    .from('profiles')
    .select('role, statut_compte')
    .eq('id', user.id)
    .single()

  if (!prof || prof.role !== 'admin' || prof.statut_compte !== 'actif') {
    return { success: false, error: 'Non autorisé' }
  }

  const db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : supabase
  const { error } = await db
    .from('messages_contact_site')
    .delete()
    .eq('id', id)
    .eq('sujet', SUJET_MARQUEUR)

  if (error) {
    return { success: false, error: error.message }
  }

  revalidatePath('/recherches-locataires')
  revalidatePath('/')
  return { success: true }
}
