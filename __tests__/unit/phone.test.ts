import { describe, it, expect } from 'vitest'
import { normalizeSenegalPhone, isEmailInput, PHONE_EMAIL_DOMAIN } from '@/lib/utils/phone'

describe('normalizeSenegalPhone', () => {
  it('normalise un numéro mobile sénégalais à 9 chiffres avec espaces', () => {
    const res = normalizeSenegalPhone('77 123 45 67')
    expect(res.isValid).toBe(true)
    expect(res.digits9).toBe('771234567')
    expect(res.waNumber).toBe('221771234567')
    expect(res.international).toBe('+221771234567')
    expect(res.display).toBe('+221 77 123 45 67')
    expect(res.syntheticEmail).toBe(`221771234567@${PHONE_EMAIL_DOMAIN}`)
  })

  it('normalise un numéro avec indicatif +221 ou 00221', () => {
    const res1 = normalizeSenegalPhone('+221 78 516 18 62')
    expect(res1.isValid).toBe(true)
    expect(res1.digits9).toBe('785161862')

    const res2 = normalizeSenegalPhone('00221760001122')
    expect(res2.isValid).toBe(true)
    expect(res2.digits9).toBe('760001122')
  })

  it('rejette un numéro trop court ou invalide', () => {
    const res = normalizeSenegalPhone('12345')
    expect(res.isValid).toBe(false)
  })

  it('détecte correctement un email vs un numéro', () => {
    expect(isEmailInput('mamadou@exemple.com')).toBe(true)
    expect(isEmailInput('77 123 45 67')).toBe(false)
  })
})

