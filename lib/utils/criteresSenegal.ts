export type PapierTerrain = 'Titre Foncier' | 'Bail' | 'Deliberation'

export type CriteresSenegal = {
  cautionMois?: number | null
  avanceMois?: number | null
  woyofal?: boolean
  eauCourante?: boolean
  meuble?: boolean
  gardiennage?: boolean
  groupeElectrogene?: boolean
  papierTerrain?: PapierTerrain | null
}

const MARKER_HEADER = '[Conditions Senegal]'

export function formatPapierLabel(papier?: PapierTerrain | null): string {
  if (papier === 'Titre Foncier') return 'Titre Foncier individuel'
  if (papier === 'Bail') return 'Bail officiel'
  if (papier === 'Deliberation') return 'Délibération communale'
  return ''
}

export function hasActiveCriteres(c: CriteresSenegal): boolean {
  return Boolean(
    (c.cautionMois && c.cautionMois > 0) ||
      (c.avanceMois && c.avanceMois > 0) ||
      c.woyofal ||
      c.eauCourante ||
      c.meuble ||
      c.gardiennage ||
      c.groupeElectrogene ||
      c.papierTerrain
  )
}

/**
 * Combine la description rédigée par le propriétaire avec un bloc structuré lisible
 * en fin de texte, compatible à 100 % avec la base Supabase existante sans migration SQL requise.
 */
export function serializeDescriptionWithCriteres(
  cleanDescription: string,
  criteres: CriteresSenegal
): string {
  const trimmed = (cleanDescription || '').trim()
  const tags: string[] = []

  if (criteres.cautionMois && criteres.cautionMois > 0) {
    tags.push(`Caution: ${criteres.cautionMois} mois`)
  }
  if (criteres.avanceMois && criteres.avanceMois > 0) {
    tags.push(`Avance: ${criteres.avanceMois} mois`)
  }
  if (criteres.papierTerrain) {
    tags.push(`Papier: ${criteres.papierTerrain}`)
  }
  if (criteres.woyofal) {
    tags.push('Woyofal individuel')
  }
  if (criteres.eauCourante) {
    tags.push("Eau Sen'Eau 24h/24")
  }
  if (criteres.meuble) {
    tags.push('Logement meuble')
  }
  if (criteres.gardiennage) {
    tags.push('Gardiennage 24h/24')
  }
  if (criteres.groupeElectrogene) {
    tags.push('Groupe electrogene')
  }

  if (tags.length === 0) {
    return trimmed
  }

  const block = `${MARKER_HEADER}\n${tags.join(' | ')}`
  return trimmed ? `${trimmed}\n\n${block}` : block
}

/**
 * Extrait la description propre et les critères Sénégal (depuis le bloc structuré
 * ou par détection intelligente sur les annonces existantes).
 */
export function parseDescriptionWithCriteres(rawDescription?: string | null): {
  cleanDescription: string
  criteres: CriteresSenegal
} {
  if (!rawDescription) {
    return { cleanDescription: '', criteres: {} }
  }

  const markerIdx = rawDescription.indexOf(MARKER_HEADER)
  if (markerIdx !== -1) {
    const cleanDescription = rawDescription.slice(0, markerIdx).trim()
    const metaLine = rawDescription
      .slice(markerIdx + MARKER_HEADER.length)
      .trim()

    const criteres: CriteresSenegal = {}
    const parts = metaLine.split('|').map((p) => p.trim())

    for (const part of parts) {
      const lower = part.toLowerCase()
      const cautionMatch = lower.match(/^caution\s*:\s*(\d+)/)
      if (cautionMatch) {
        criteres.cautionMois = Number(cautionMatch[1])
        continue
      }
      const avanceMatch = lower.match(/^avance\s*:\s*(\d+)/)
      if (avanceMatch) {
        criteres.avanceMois = Number(avanceMatch[1])
        continue
      }
      if (lower.startsWith('papier:')) {
        const val = part.slice('papier:'.length).trim().toLowerCase()
        if (val.includes('titre foncier')) criteres.papierTerrain = 'Titre Foncier'
        else if (val.includes('bail')) criteres.papierTerrain = 'Bail'
        else if (val.includes('deliberation') || val.includes('délibération')) {
          criteres.papierTerrain = 'Deliberation'
        }
        continue
      }
      if (lower.includes('woyofal')) criteres.woyofal = true
      if (lower.includes('eau')) criteres.eauCourante = true
      if (lower.includes('meuble') || lower.includes('meublé')) criteres.meuble = true
      if (lower.includes('gardiennage')) criteres.gardiennage = true
      if (lower.includes('groupe')) criteres.groupeElectrogene = true
    }

    return { cleanDescription, criteres }
  }

  // Détection implicite douce pour les annonces existantes ou d'illustration
  const norm = rawDescription
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  const inferred: CriteresSenegal = {}
  if (norm.includes('woyofal')) inferred.woyofal = true
  if (norm.includes("sen'eau") || norm.includes('seneau') || norm.includes('eau courante') || norm.includes("reserve d'eau")) {
    inferred.eauCourante = true
  }
  if (norm.includes('gardiennage')) inferred.gardiennage = true
  if (norm.includes('groupe electrogene')) inferred.groupeElectrogene = true
  if (norm.includes('titre foncier')) inferred.papierTerrain = 'Titre Foncier'

  return {
    cleanDescription: rawDescription.trim(),
    criteres: inferred,
  }
}
