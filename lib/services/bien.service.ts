import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Bien, BienImage, Profile } from '@/types'
import {
  ACTIVER_ANNONCES_VITRINE,
  DEMO_BIENS,
  SEUIL_REMPLACEMENT_VRAIES_ANNONCES,
  filterDemoBiens,
  getDemoBienById,
  getFallbackImageForType,
  resolveSenegalCoords,
} from '@/lib/data/demoBiens'

/**
 * Récupère tous les biens d'un propriétaire spécifique
 */
export async function getBiensProprietaire(proprietaireId: string): Promise<Bien[]> {
  const supabase = await createClient()
  const { data: biens, error } = await supabase
    .from('biens')
    .select('*, biens_images(url, ordre)')
    .eq('proprietaire_id', proprietaireId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Erreur getBiensProprietaire:', error)
    return []
  }

  return (biens || []).map((b) => {
    const images = Array.isArray(b.biens_images) ? [...b.biens_images] : []
    const sortedImages = images.sort(
      (a: Partial<BienImage>, c: Partial<BienImage>) => (a.ordre || 0) - (c.ordre || 0)
    )
    return {
      ...b,
      biens_images: sortedImages,
      image_principale:
        sortedImages.length > 0 ? sortedImages[0].url : getFallbackImageForType(b.type),
    }
  }) as unknown as Bien[]
}

/**
 * Récupère les biens publics pour la recherche.
 * Tant qu'il y a moins de 6 vraies annonces au total dans la base, complète
 * intelligemment avec les annonces vitrines (les vraies annonces passent toujours en premier !).
 */
export async function searchBiensPubliques(filtres?: {
  type?: string
  transaction?: string
  ville?: string
  prix_min?: string
  prix_max?: string
  tri?: string
  nb_chambres?: string
}): Promise<Bien[]> {
  const supabase = await createClient()

  let query = supabase
    .from('biens')
    .select(
      'id, titre, type, transaction, prix, superficie, nb_chambres, quartier, ville, adresse, latitude, longitude, sponsorise_jusqu_a, telephone, whatsapp, statut, trust_score, photos_verified, availability_confirmed_at, created_at, biens_images(url, ordre), profiles(is_verified, type_compte)'
    )
    .eq('publie', true)
    .order('sponsorise_jusqu_a', { ascending: false, nullsFirst: false })

  switch (filtres?.tri) {
    case 'prix_asc':
      query = query.order('prix', { ascending: true })
      break
    case 'prix_desc':
      query = query.order('prix', { ascending: false })
      break
    case 'superficie':
      query = query.order('superficie', { ascending: false, nullsFirst: false })
      break
    default:
      query = query.order('created_at', { ascending: false })
  }

  if (filtres?.type) query = query.eq('type', filtres.type)
  if (filtres?.transaction) query = query.eq('transaction', filtres.transaction)
  if (filtres?.ville) {
    query = query.or(
      `ville.ilike.%${filtres.ville}%,quartier.ilike.%${filtres.ville}%,adresse.ilike.%${filtres.ville}%`
    )
  }
  if (filtres?.prix_min && !isNaN(Number(filtres.prix_min))) {
    query = query.gte('prix', Number(filtres.prix_min))
  }
  if (filtres?.prix_max && !isNaN(Number(filtres.prix_max))) {
    query = query.lte('prix', Number(filtres.prix_max))
  }
  if (filtres?.nb_chambres && !isNaN(Number(filtres.nb_chambres))) {
    query = query.gte('nb_chambres', Number(filtres.nb_chambres))
  }

  const [{ data: biens, error }, { count: totalVraisBiens }] = await Promise.all([
    query,
    supabase.from('biens').select('*', { count: 'exact', head: true }).eq('publie', true),
  ])

  if (error) {
    console.error('Erreur searchBiensPubliques:', error)
  }

  const vraisBiens = ((biens || []).map((b) => {
    const images = Array.isArray(b.biens_images) ? [...b.biens_images] : []
    const sorted = images.sort(
      (a: Partial<BienImage>, c: Partial<BienImage>) => (a.ordre || 0) - (c.ordre || 0)
    )
    const coords = resolveSenegalCoords(b)
    return {
      ...b,
      latitude: coords.latitude,
      longitude: coords.longitude,
      image_principale: sorted.length > 0 ? sorted[0].url : getFallbackImageForType(b.type),
    }
  }) as unknown as Bien[])

  // Si les vrais utilisateurs ont déjà publié >= 6 annonces, on n'affiche que les vraies !
  if (!ACTIVER_ANNONCES_VITRINE || (totalVraisBiens ?? 0) >= SEUIL_REMPLACEMENT_VRAIES_ANNONCES) {
    return vraisBiens
  }

  // Sinon, les vraies annonces s'affichent EN PREMIER, complétées par les annonces vitrines
  const demos = filterDemoBiens(filtres)
  return [...vraisBiens, ...demos]
}

/**
 * Récupère un bien spécifique par son ID (supporte aussi les biens vitrines `demo-*`)
 */
export async function getBienById(id: string): Promise<Bien | null> {
  if (id.startsWith('demo-')) {
    return getDemoBienById(id)
  }

  const supabase = await createClient()
  const { data: bien, error } = await supabase
    .from('biens')
    .select('*, biens_images(url, ordre), profiles(id, is_verified, type_compte, nom)')
    .eq('id', id)
    .single()

  if (error || !bien) {
    console.error('Erreur getBienById:', error)
    return null
  }

  const images = Array.isArray(bien.biens_images) ? [...bien.biens_images] : []
  const sorted = images.sort(
    (a: Partial<BienImage>, c: Partial<BienImage>) => (a.ordre || 0) - (c.ordre || 0)
  )
  return {
    ...bien,
    biens_images:
      sorted.length > 0
        ? sorted
        : [{ id: 'fallback-0', url: getFallbackImageForType(bien.type), ordre: 0 }],
    image_principale: sorted.length > 0 ? sorted[0].url : getFallbackImageForType(bien.type),
  } as unknown as Bien
}

/**
 * Récupère les informations publiques de la Vitrine d'un propriétaire ou d'une agence
 * (compatible visiteurs anonymes grâce à une lecture strictement limitée aux champs publics).
 */
export async function getVitrineProprietaire(proprietaireId: string): Promise<{
  proprietaire: Pick<Profile, 'id' | 'nom' | 'telephone' | 'is_verified' | 'type_compte' | 'created_at'>
  biens: Bien[]
  estExemple?: boolean
} | null> {
  if (proprietaireId.startsWith('demo-')) {
    return {
      proprietaire: {
        id: 'demo-vitrine',
        nom: 'Agence Teranga Immo (Vitrine Exemple)',
        telephone: '+221 77 036 26 16',
        is_verified: true,
        type_compte: 'agence',
        created_at: new Date().toISOString(),
      },
      biens: DEMO_BIENS,
      estExemple: true,
    }
  }

  const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!UUID_REGEX.test(proprietaireId)) {
    return null
  }

  const supabase = await createClient()
  let db = supabase
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      db = createAdminClient()
    } catch {
      db = supabase
    }
  }

  const [{ data: profil }, { data: biensRows }] = await Promise.all([
    db
      .from('profiles')
      .select('id, nom, telephone, is_verified, type_compte, created_at, statut_compte')
      .eq('id', proprietaireId)
      .single(),
    db
      .from('biens')
      .select(
        'id, proprietaire_id, titre, type, transaction, prix, superficie, nb_chambres, quartier, ville, adresse, latitude, longitude, publie, statut, statut_moderation, sponsorise_jusqu_a, telephone, whatsapp, trust_score, photos_verified, availability_confirmed_at, created_at, biens_images(id, url, ordre)'
      )
      .eq('proprietaire_id', proprietaireId)
      .eq('publie', true)
      .order('sponsorise_jusqu_a', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false }),
  ])

  if (!profil || profil.statut_compte === 'suspendu') {
    return null
  }

  const biensPublics = (biensRows || [])
    .filter((b: any) => !b.statut_moderation || b.statut_moderation === 'valide')
    .map((b: any) => {
      const images = Array.isArray(b.biens_images) ? [...b.biens_images] : []
      const sorted = images.sort(
        (a: Partial<BienImage>, c: Partial<BienImage>) => (a.ordre || 0) - (c.ordre || 0)
      )
      const coords = resolveSenegalCoords(b)
      return {
        ...b,
        latitude: coords.latitude,
        longitude: coords.longitude,
        image_principale: sorted.length > 0 ? sorted[0].url : getFallbackImageForType(b.type),
        profiles: {
          nom: profil.nom,
          is_verified: profil.is_verified,
          type_compte: profil.type_compte,
        },
      }
    }) as unknown as Bien[]

  return {
    proprietaire: {
      id: profil.id,
      nom: profil.nom,
      telephone: profil.telephone,
      is_verified: profil.is_verified,
      type_compte: profil.type_compte,
      created_at: profil.created_at,
    },
    biens: biensPublics,
  }
}

/**
 * Récupère jusqu'à `limit` annonces similaires (même opération, priorité même type, même ville et budget proche).
 */
export async function getBiensSimilaires(bien: Bien, limit = 3): Promise<Bien[]> {
  const candidats = await searchBiensPubliques({ transaction: bien.transaction })
  const autres = candidats.filter((b) => b.id !== bien.id && b.statut === 'disponible')

  const villeRef = (bien.ville || '').toLowerCase().trim()
  const quartierRef = (bien.quartier || '').toLowerCase().trim()

  const scored = autres.map((b) => {
    let score = 0
    if (b.type === bien.type) score += 4
    if (villeRef && (b.ville || '').toLowerCase().trim() === villeRef) score += 3
    if (quartierRef && (b.quartier || '').toLowerCase().trim() === quartierRef) score += 2
    if (bien.prix > 0 && b.prix > 0) {
      const ratio = Math.abs(b.prix - bien.prix) / bien.prix
      if (ratio <= 0.35) score += 3
      else if (ratio <= 0.65) score += 1
    }
    return { bien: b, score }
  })

  scored.sort((a, b) => b.score - a.score)
  return scored.slice(0, limit).map((s) => s.bien)
}
