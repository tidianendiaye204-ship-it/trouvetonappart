'use client'

import { useState } from 'react'
import { Check, Copy, Share2 } from 'lucide-react'
import type { Bien } from '@/types'
import { formatPapierLabel, parseDescriptionWithCriteres } from '@/lib/utils/criteresSenegal'

export default function BoutonPartageStatutProprio({ bien }: { bien: Bien }) {
  const [copied, setCopied] = useState(false)

  const buildStatusText = () => {
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SITE_URL || 'https://trouvetonappart.com'
    const url = `${origin}/annonce/${bien.id}`
    const entete = bien.transaction === 'location' ? 'A LOUER' : 'A VENDRE'
    const prixStr = `${bien.prix.toLocaleString('fr-FR')} FCFA${
      bien.transaction === 'location' ? ' / mois' : ''
    }`
    const lieu = [bien.quartier, bien.ville].filter(Boolean).join(', ') || 'Sénégal'

    const { criteres } = parseDescriptionWithCriteres(bien.description)
    const atouts: string[] = []
    if (bien.nb_chambres) atouts.push(`${bien.nb_chambres} chambre(s)`)
    if (bien.superficie) atouts.push(`${bien.superficie} m²`)
    if (criteres.woyofal) atouts.push('Woyofal individuel')
    if (criteres.eauCourante) atouts.push("Eau Sen'Eau")
    if (criteres.papierTerrain) atouts.push(formatPapierLabel(criteres.papierTerrain))

    const lignes = [
      `*${entete} — ${bien.titre}*`,
      `Localisation : ${lieu}`,
      `Prix : *${prixStr}*`,
      atouts.length > 0 ? `Détails : ${atouts.join(' • ')}` : null,
      bien.telephone ? `Contact : ${bien.telephone}` : null,
      `Photos & visite : ${url}`,
    ].filter(Boolean)

    return lignes.join('\n')
  }

  const handleShareWhatsApp = () => {
    const text = buildStatusText()
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`
    window.open(waUrl, '_blank', 'noopener,noreferrer')
  }

  const handleCopy = async () => {
    const text = buildStatusText()
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      handleShareWhatsApp()
    }
  }

  return (
    <div className="flex items-center gap-2 pt-3 mt-3 border-t border-ardoise-gris/10">
      <button
        type="button"
        onClick={handleShareWhatsApp}
        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#25D366]/12 hover:bg-[#25D366] text-[#15803d] hover:text-white rounded-xl py-2 px-3 text-xs font-black transition-colors cursor-pointer"
        title="Publier sur mon Statut WhatsApp ou envoyer à un client"
      >
        <Share2 className="w-3.5 h-3.5" />
        Partager sur WhatsApp
      </button>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center justify-center gap-1 bg-sable-fond hover:bg-slate-200/70 text-quasi-noir rounded-xl py-2 px-2.5 text-xs font-bold transition-colors cursor-pointer shrink-0"
        title="Copier le texte prêt pour Statut WhatsApp ou Facebook"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emeraude" />
            <span className="text-emeraude">Copié</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5 text-ardoise-gris" />
            <span>Copier</span>
          </>
        )}
      </button>
    </div>
  )
}
