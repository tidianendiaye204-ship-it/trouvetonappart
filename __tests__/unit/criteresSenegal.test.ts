import { describe, it, expect } from 'vitest'
import {
  formatPapierLabel,
  hasActiveCriteres,
  parseDescriptionWithCriteres,
  serializeDescriptionWithCriteres,
} from '@/lib/utils/criteresSenegal'

describe('criteresSenegal', () => {
  it('sérialise et relit fidèlement tous les critères Sénégal sans altérer la description', () => {
    const clean = 'Bel appartement lumineux au 2ème étage à Sacré-Cœur.'
    const serialized = serializeDescriptionWithCriteres(clean, {
      cautionMois: 2,
      avanceMois: 1,
      woyofal: true,
      eauCourante: true,
      meuble: false,
      gardiennage: true,
      groupeElectrogene: true,
    })

    const parsed = parseDescriptionWithCriteres(serialized)
    expect(parsed.cleanDescription).toBe(clean)
    expect(parsed.criteres.cautionMois).toBe(2)
    expect(parsed.criteres.avanceMois).toBe(1)
    expect(parsed.criteres.woyofal).toBe(true)
    expect(parsed.criteres.eauCourante).toBe(true)
    expect(parsed.criteres.gardiennage).toBe(true)
    expect(parsed.criteres.groupeElectrogene).toBe(true)
    expect(hasActiveCriteres(parsed.criteres)).toBe(true)
  })

  it('gère les terrains avec Titre Foncier, Bail ou Délibération', () => {
    const raw = serializeDescriptionWithCriteres('Terrain viabilisé à Diamniadio.', {
      papierTerrain: 'Titre Foncier',
    })
    const parsed = parseDescriptionWithCriteres(raw)
    expect(parsed.cleanDescription).toBe('Terrain viabilisé à Diamniadio.')
    expect(parsed.criteres.papierTerrain).toBe('Titre Foncier')
    expect(formatPapierLabel(parsed.criteres.papierTerrain)).toBe('Titre Foncier individuel')
  })

  it('retourne la description intacte quand aucun critère nest sélectionné', () => {
    const raw = serializeDescriptionWithCriteres('Studio simple à Ouakam.', {})
    expect(raw).toBe('Studio simple à Ouakam.')
    expect(hasActiveCriteres({})).toBe(false)
  })

  it('détecte automatiquement Woyofal et Titre Foncier dans les annonces existantes', () => {
    const parsed = parseDescriptionWithCriteres(
      'Terrain avec Titre Foncier individuel et compteur Woyofal déjà installé.'
    )
    expect(parsed.criteres.papierTerrain).toBe('Titre Foncier')
    expect(parsed.criteres.woyofal).toBe(true)
  })
})
