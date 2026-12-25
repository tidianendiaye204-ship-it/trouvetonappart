'use server'

import { createClient } from '@/lib/supabase/server'
import { getDemoBienById, getFallbackImageForType, resolveSenegalCoords } from '@/lib/data/demoBiens'
import { Bien } from '@/types'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function fetchBiensByIds(ids: string[]): Promise<Bien[]> {
  if (!ids || ids.length === 0) return []

  const favorisMap = new Map<string, Bien>()

  // 1. Résoudre les annonces d'illustration (IDs non-UUID comme "demo-...")
  for (const id of ids) {
    if (!UUID_REGEX.test(id)) {
      const demo = getDemoBienById(id)
      if (demo) {
        favorisMap.set(id, demo)
      }
    }
  }

  // 2. Interroger Supabase uniquement avec des UUID valides (évite l'erreur PostgreSQL 22P02)
  const uuidIds = ids.filter((id) => UUID_REGEX.test(id))

  if (uuidIds.length > 0) {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('biens')
      .select('*, biens_images(id, url, ordre), profiles!proprietaire_id(nom, is_verified, type_compte)')
      .in('id', uuidIds)

    if (error) {
      console.error('Error fetching favoris from Supabase:', error)
    } else if (data) {
      for (const b of data) {
        const images = Array.isArray(b.biens_images)
          ? [...b.biens_images].sort((a: any, c: any) => (a.ordre || 0) - (c.ordre || 0))
          : []
        const coords = resolveSenegalCoords(b)
        const fallbackUrl = getFallbackImageForType(b.type)

        favorisMap.set(b.id, {
          ...b,
          latitude: coords.latitude,
          longitude: coords.longitude,
          biens_images: images.length > 0 ? images : [{ id: `fallback-${b.id}`, url: fallbackUrl, ordre: 0 }],
          image_principale: images.length > 0 ? images[0].url : fallbackUrl,
        } as Bien)
      }
    }
  }

  // Conserver l'ordre exact d'ajout en favoris (du plus récent au plus ancien si inversé côté UI)
  return ids.map((id) => favorisMap.get(id)).filter(Boolean) as Bien[]
}
