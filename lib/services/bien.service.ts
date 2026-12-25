import { createClient } from '@/lib/supabase/server'
import type { Bien, BienImage } from '@/types'
import {
  ACTIVER_ANNONCES_VITRINE,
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
    .select('*, biens_images(url, ordre), profiles(is_verified, type_compte, nom)')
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
