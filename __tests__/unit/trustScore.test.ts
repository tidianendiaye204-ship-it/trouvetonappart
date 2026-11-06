import { describe, it, expect } from 'vitest'
import { calculerScoreConfiance } from '@/lib/utils/trustScore'

describe('TrustScore Utils', () => {
  it('retourne 0 si aucune donnée pertinente n\'est fournie', () => {
    expect(calculerScoreConfiance({}, {})).toBe(0)
  })

  it('ajoute 20 points s\'il y a des photos', () => {
    const bien = { biens_images: [{ url: 'photo1.jpg' }] as any }
    expect(calculerScoreConfiance(bien)).toBe(20)
  })

  it('ajoute 20 points si le prix est > 0', () => {
    expect(calculerScoreConfiance({ prix: 100000 })).toBe(20)
  })

  it('ajoute 20 points si la ville est renseignée', () => {
    expect(calculerScoreConfiance({ ville: 'Dakar' })).toBe(20)
  })

  it('ajoute 30 points si le profil est vérifié', () => {
    expect(calculerScoreConfiance({}, { is_verified: true })).toBe(30)
  })

  it('ajoute 10 points si le bien a été créé récemment (< 7 jours)', () => {
    const hier = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    expect(calculerScoreConfiance({ created_at: hier })).toBe(10)
  })

  it('calcule correctement le score maximum cappé à 100', () => {
    const hier = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const bien = {
      biens_images: [{ url: 'photo1.jpg' }] as any, // +20
      prix: 100000, // +20
      ville: 'Dakar', // +20
      created_at: hier // +10
    }
    const profile = { is_verified: true } // +30

    // Total brut: 20+20+20+10+30 = 100
    expect(calculerScoreConfiance(bien, profile)).toBe(100)
  })
})
