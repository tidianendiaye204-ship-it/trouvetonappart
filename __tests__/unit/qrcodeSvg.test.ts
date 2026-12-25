import { describe, it, expect } from 'vitest'
import { encodeQrMatrix } from '@/lib/utils/qrcodeSvg'

describe('encodeQrMatrix', () => {
  it('génère une matrice carrée ISO/IEC 18004 valide pour une URL courte (Version 2 = 25x25)', () => {
    const m = encodeQrMatrix('https://trouvetonappart.com')
    expect(m.length).toBe(25)
    expect(m[0].length).toBe(25)

    // Vérifier les 3 coins des Finder Patterns (7x7 avec centre noir à (3,3), (3, size-4), (size-4, 3))
    expect(m[0][0]).toBe(true)
    expect(m[3][3]).toBe(true)
    expect(m[0][24]).toBe(true)
    expect(m[3][21]).toBe(true)
    expect(m[24][0]).toBe(true)
    expect(m[21][3]).toBe(true)

    // Séparateur blanc autour du finder supérieur gauche (ligne 7, cols 0..7)
    for (let c = 0; c <= 7; c++) {
      expect(m[7][c]).toBe(false)
    }
  })

  it('génère sans erreur un QR Code pour une URL complète de Vitrine avec UUID', () => {
    const url = 'https://trouvetonappart.vercel.app/vitrine/63182f32-9819-4581-9bb7-620cec7ebfca'
    const m = encodeQrMatrix(url)
    expect(m.length).toBeGreaterThanOrEqual(33)
    expect(m.length).toBe(m[0].length)
    // Dark module toujours actif à (size - 8, 8)
    expect(m[m.length - 8][8]).toBe(true)
  })
})
