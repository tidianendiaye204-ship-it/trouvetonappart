/**
 * Utilitaires pour normaliser les numéros de téléphone sénégalais (+221)
 * et gérer la connexion par numéro de téléphone.
 */

export const PHONE_EMAIL_DOMAIN = 'tel.trouvetonappart.sn'

/**
 * Nettoie un numéro de téléphone et retourne ses différentes formes normalisées pour le Sénégal.
 * Exemple d'entrées acceptées :
 * - "77 123 45 67"
 * - "771234567"
 * - "+221 77 123 45 67"
 * - "00221771234567"
 * - "221771234567"
 */
export function normalizeSenegalPhone(input: string): {
  isValid: boolean
  digits9: string
  waNumber: string
  international: string
  display: string
  syntheticEmail: string
} {
  const rawDigits = input.replace(/[^0-9]/g, '')

  let digits9 = rawDigits
  if (rawDigits.startsWith('00221') && rawDigits.length === 14) {
    digits9 = rawDigits.slice(5)
  } else if (rawDigits.startsWith('221') && rawDigits.length === 12) {
    digits9 = rawDigits.slice(3)
  }

  // Au Sénégal, les numéros mobiles commencent par 7 (70, 75, 76, 77, 78) et fixes par 3 (33, 30) et font 9 chiffres
  const isValid = /^[73][0-9]{8}$/.test(digits9)
  const waNumber = isValid ? `221${digits9}` : rawDigits
  const international = isValid ? `+221${digits9}` : `+${rawDigits}`
  const display = isValid
    ? `+221 ${digits9.slice(0, 2)} ${digits9.slice(2, 5)} ${digits9.slice(5, 7)} ${digits9.slice(7, 9)}`
    : input.trim()

  return {
    isValid,
    digits9,
    waNumber,
    international,
    display,
    syntheticEmail: `${waNumber}@${PHONE_EMAIL_DOMAIN}`,
  }
}

/**
 * Détermine si l'identifiant saisi est une adresse email ou un numéro de téléphone
 */
export function isEmailInput(input: string): boolean {
  return input.includes('@')
}

