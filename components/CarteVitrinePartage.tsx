'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Check, Copy, ExternalLink, Printer, QrCode, Share2, Store } from 'lucide-react'
import { encodeQrMatrix } from '@/lib/utils/qrcodeSvg'

export default function CarteVitrinePartage({
  proprietaireId,
  nomProprietaire,
  nbBiens = 0,
  compact = false,
}: {
  proprietaireId: string
  nomProprietaire?: string | null
  nbBiens?: number
  compact?: boolean
}) {
  const [copied, setCopied] = useState(false)
  const [showQr, setShowQr] = useState(false)

  const vitrinePath = `/vitrine/${proprietaireId}`

  const getFullUrl = () => {
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : process.env.NEXT_PUBLIC_SITE_URL || 'https://trouvetonappart.com'
    return `${origin}${vitrinePath}`
  }

  const qrMatrix = useMemo(() => {
    try {
      const base =
        typeof window !== 'undefined'
          ? window.location.origin
          : process.env.NEXT_PUBLIC_SITE_URL || 'https://trouvetonappart.com'
      return encodeQrMatrix(`${base}${vitrinePath}`)
    } catch {
      return null
    }
  }, [vitrinePath])

  const handleCopyLink = async () => {
    const fullUrl = getFullUrl()
    try {
      await navigator.clipboard.writeText(fullUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt('Copiez votre lien Vitrine :', fullUrl)
    }
  }

  const handleShareWhatsApp = () => {
    const fullUrl = getFullUrl()
    const nom = nomProprietaire || 'Mon Catalogue Immobilier'
    const texte = [
      `*CATALOGUE IMMOBILIER — ${nom}*`,
      nbBiens > 0
        ? `Consultez mes ${nbBiens} bien(s) disponible(s) au Sénégal (photos, prix en FCFA et localisation GPS) :`
        : `Consultez tous mes biens disponibles au Sénégal (photos, prix en FCFA et localisation GPS) :`,
      fullUrl,
    ].join('\n\n')

    window.open(`https://wa.me/?text=${encodeURIComponent(texte)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="bg-white rounded-3xl border border-indigo-principal/20 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-principal text-white flex items-center justify-center shrink-0 shadow-sm">
            <Store className="w-5 h-5 text-safran-accent" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display font-black text-base sm:text-lg text-quasi-noir">
                {compact ? 'Partager ce catalogue' : 'Ma Vitrine Publique & QR Code'}
              </h2>
              <span className="text-[10px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-principal px-2.5 py-0.5 rounded-full">
                Lien Bio WhatsApp / Réseaux
              </span>
            </div>
            <p className="text-xs sm:text-sm text-ardoise-gris mt-0.5">
              {compact
                ? 'Envoyez ce lien unique ou faites scanner le QR Code pour afficher toutes les annonces de ce propriétaire.'
                : 'Un lien unique qui regroupe toutes vos maisons en ligne. Idéal pour votre profil WhatsApp Business, TikTok, Facebook ou carte de visite.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-sable-fond hover:bg-slate-200/70 text-quasi-noir border border-slate-200 text-xs font-black transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emeraude" />
                <span className="text-emeraude">Lien copié</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-indigo-principal" />
                <span>Copier mon lien</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-black shadow-2xs transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            WhatsApp
          </button>

          <button
            type="button"
            onClick={() => setShowQr((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-black border transition-colors cursor-pointer ${
              showQr
                ? 'bg-quasi-noir text-white border-quasi-noir'
                : 'bg-white hover:bg-indigo-50 text-indigo-principal border-indigo-200'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            QR Code
          </button>

          {!compact && (
            <Link
              href={vitrinePath}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-principal hover:bg-indigo-800 text-white text-xs font-black shadow-2xs transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Voir ma vitrine
            </Link>
          )}
        </div>
      </div>

      {showQr && qrMatrix && (
        <div className="pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center gap-5 bg-sable-fond/60 p-4 sm:p-5 rounded-2xl">
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm shrink-0">
            <svg
              viewBox={`0 0 ${qrMatrix.length + 8} ${qrMatrix.length + 8}`}
              className="w-36 h-36 sm:w-40 sm:h-40"
              shapeRendering="crispEdges"
              role="img"
              aria-label="QR Code de la vitrine immobilière"
            >
              <rect width="100%" height="100%" fill="#FFFFFF" />
              {qrMatrix.map((row, r) =>
                row.map((dark, c) =>
                  dark ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c + 4}
                      y={r + 4}
                      width={1}
                      height={1}
                      fill="#0F172A"
                    />
                  ) : null
                )
              )}
            </svg>
          </div>

          <div className="space-y-2.5 text-center sm:text-left">
            <p className="font-display font-black text-quasi-noir text-base">
              QR Code Catalogue — {nomProprietaire || 'TrouveTonAppart'}
            </p>
            <p className="text-xs text-ardoise-gris max-w-md leading-relaxed">
              Tout client qui scanne ce code avec l&apos;appareil photo de son téléphone ouvre immédiatement votre catalogue complet avec vos photos, vos prix en FCFA et votre contact WhatsApp.
            </p>
            <div className="pt-1 flex flex-wrap justify-center sm:justify-start gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-principal text-white text-xs font-black hover:bg-indigo-800 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimer l&apos;affiche QR Code
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
