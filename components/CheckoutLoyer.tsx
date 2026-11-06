'use client'

import { useState } from 'react'
import { Copy, CheckCircle2, MessageCircle, PhoneCall } from 'lucide-react'
import { normalizeSenegalPhone } from '@/lib/utils/phone'

type CheckoutLoyerProps = {
  paiementId: string
  montant: number
  periode?: string
  bienTitre?: string
  locataireNom?: string
  proprietaireNom?: string
  proprietaireTelephone?: string
}

export default function CheckoutLoyer({
  montant,
  periode = 'ce mois',
  bienTitre = 'le logement',
  locataireNom = 'Locataire',
  proprietaireNom = 'Propriétaire',
  proprietaireTelephone = '',
}: CheckoutLoyerProps) {
  const [copied, setCopied] = useState(false)

  const normalized = normalizeSenegalPhone(proprietaireTelephone)
  const phoneDisplay = normalized.isValid ? normalized.display : proprietaireTelephone
  const waNumber = normalized.isValid ? normalized.waNumber : proprietaireTelephone.replace(/[^0-9]/g, '')
  const montantFormate = new Intl.NumberFormat('fr-SN').format(montant)

  const handleCopy = () => {
    if (!proprietaireTelephone) return
    navigator.clipboard.writeText(normalized.isValid ? normalized.digits9 : proprietaireTelephone)
    setCopied(true)
    setTimeout(() => setCopied(false), 3000)
  }

  const waMessage = encodeURIComponent(
    `Bonjour ${proprietaireNom},\n\nJe viens de vous envoyer le paiement de mon loyer de *${montantFormate} FCFA* pour le mois de *${periode}* (${bienTitre}).\n\nMerci de valider le paiement pour m'envoyer mon reçu de loyer !\n— ${locataireNom}`
  )

  return (
    <div className="mt-6 border-t border-ardoise-gris/10 pt-6 space-y-6">
      <div className="bg-sable-fond rounded-2xl p-5 border border-ardoise-gris/15 space-y-4">
        <p className="text-sm font-bold text-quasi-noir">
          1. Envoyez le loyer par Wave ou Orange Money directement à votre propriétaire :
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-ardoise-gris/15">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1423C4] rounded-xl flex items-center justify-center text-white font-black text-base">
              W
            </div>
            <div className="w-10 h-10 bg-[#FF6600] rounded-xl flex items-center justify-center text-white font-black text-xs">
              OM
            </div>
            <div>
              <p className="text-xs font-bold text-ardoise-gris">{proprietaireNom}</p>
              <p className="font-display text-xl font-black text-quasi-noir">
                {phoneDisplay || 'Contactez votre propriétaire'}
              </p>
            </div>
          </div>

          {proprietaireTelephone && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 bg-sable-fond hover:bg-ardoise-gris/15 text-quasi-noir px-4 py-2 rounded-xl text-xs font-bold transition-colors"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emeraude" /> Numéro copié !
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copier le numéro
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-bold text-quasi-noir">
          2. Après votre envoi, prévenez votre propriétaire en 1 clic pour recevoir votre reçu officiel :
        </p>

        <a
          href={waNumber ? `https://wa.me/${waNumber}?text=${waMessage}` : `https://wa.me/?text=${waMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 rounded-full bg-[#25D366] hover:brightness-105 text-white px-8 py-4 font-black text-base shadow-lg transition-all active:scale-95"
        >
          <MessageCircle className="w-5 h-5" />
          J&apos;ai payé — Prévenir mon propriétaire sur WhatsApp
        </a>

        {proprietaireTelephone && (
          <a
            href={`tel:${proprietaireTelephone}`}
            className="w-full flex items-center justify-center gap-2 rounded-full bg-sable-fond hover:bg-ardoise-gris/10 text-quasi-noir px-6 py-3 font-bold text-sm transition-colors"
          >
            <PhoneCall className="w-4 h-4 text-indigo-principal" />
            Appeler mon propriétaire ({phoneDisplay})
          </a>
        )}
      </div>
    </div>
  )
}
