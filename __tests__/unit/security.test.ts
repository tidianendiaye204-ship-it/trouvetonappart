import { describe, it, expect } from 'vitest'
import { isValidPhone, sanitizeText } from '@/lib/security'

describe('Security Utils', () => {
  describe('isValidPhone', () => {
    it('accepte les numéros de téléphone sénégalais standards', () => {
      expect(isValidPhone('+221 77 123 45 67')).toBe(true)
      expect(isValidPhone('771234567')).toBe(true)
      expect(isValidPhone('+221771234567')).toBe(true)
    })

    it('accepte les espaces et tirets', () => {
      expect(isValidPhone('77-123-45-67')).toBe(true)
      expect(isValidPhone('+221 77-123-4567')).toBe(true)
    })

    it('rejette les textes qui ne sont pas des numéros', () => {
      expect(isValidPhone('Ceci est un test')).toBe(false)
      expect(isValidPhone('77 123 45 67 abc')).toBe(false)
    })
  })

  describe('sanitizeText', () => {
    it('échappe les balises HTML basiques (XSS prevention)', () => {
      const input = '<script>alert("XSS")</script>'
      const output = sanitizeText(input)
      expect(output).not.toContain('<script>')
      expect(output).toBe('&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;')
    })

    it('retourne une chaîne vide si l\'input est nullish', () => {
      expect(sanitizeText(null as any)).toBe('')
      expect(sanitizeText(undefined as any)).toBe('')
    })

    it('n\'altère pas le texte normal sans balise', () => {
      const normalText = 'Bonjour, je suis intéressé par ce bien.'
      expect(sanitizeText(normalText)).toBe(normalText)
    })
  })
})
