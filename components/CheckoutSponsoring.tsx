'use client'

import { useState } from 'react'
import { PLANS_SPONSORING, formatMontant } from '@/lib/sponsoring/config'
import { PlanSponsoring } from '@/types'
import { Check, MessageCircle, PhoneCall, Copy, CheckCircle2 } from 'lucide-react'

const ADMIN_WHATSAPP = '221770362616'
const ADMIN_PHONE_DISPLAY = '77 036 26 16'

export default function CheckoutSponsoring({
  bienId,
  bienTitre,
}: {
  bienId: string
  bienTitre?: string
}) {
  const [selectedJours, setSelectedJours] = useState<PlanSponsoring>(14)
  const [copied, setCopied] = useState(false)

  const selectedPlan = PLANS_SPONSORING.find((p) => p.jours === selectedJours)!

  const handleCopyNumber = () => {
    navigator.clipboard.writeText('770362616')
    setCopied(true)
    setTimeout(() => setCopied(false), 3000)
  }

  const messageWhatsApp = encodeURIComponent(
    `Bonjour Admin TrouveTonAppart,\n\nJe souhaite afficher mon annonce en 1ère page :\n🏠 Maison : ${bienTitre || bienId}\n⏱️ Durée choisie : ${selectedPlan.label}\n💰 Montant : ${formatMontant(selectedPlan.montant)}\n\nMerci d'activer la mise en 1ère page de mon annonce !`
  )

  return (
    <div className="space-y-10">
      {/* Étape 1 : Choix de la durée */}
      <div>
        <h2 className="font-display text-xl font-black text-quasi-noir mb-4 text-center">
          1. Choisissez la durée d&apos;affichage en 1ère page
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS_SPONSORING.map((plan) => (
            <div
              key={plan.jours}
              onClick={() => setSelectedJours(plan.jours as PlanSponsoring)}
              className={`
                relative cursor-pointer rounded-3xl p-6 transition-all duration-300
                border-2 flex flex-col h-full
                ${
                  selectedJours === plan.jours
                    ? 'border-indigo-principal bg-indigo-principal/5 shadow-xl scale-105 z-10'
                    : 'border-ardoise-gris/20 bg-white hover:border-indigo-principal/30 hover:shadow-md'
                }
              `}
            >
              {plan.badge && (
                <div
                  className={`
                  absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider
                  ${plan.populaire ? 'bg-safran-accent text-quasi-noir shadow-md' : 'bg-quasi-noir text-white'}
                `}
                >
                  {plan.badge}
                </div>
              )}

              <div className="text-center mb-6 pt-2">
                <h3 className="font-display text-2xl font-black text-quasi-noir mb-2">{plan.label}</h3>
                <p className="text-sm text-ardoise-gris h-10">{plan.description}</p>
              </div>

              <div className="text-center mb-6">
                <span className="font-display text-4xl font-black text-indigo-principal">
                  {formatMontant(plan.montant).replace('FCFA', '')}
                </span>
                <span className="text-sm font-bold text-ardoise-gris ml-1">FCFA</span>
              </div>

              <div className="mt-auto">
                <div
                  className={`
                  flex items-center justify-center gap-2 rounded-xl py-3 font-bold text-sm transition-colors
                  ${
                    selectedJours === plan.jours
                      ? 'bg-indigo-principal text-white'
                      : 'bg-sable-fond text-ardoise-gris'
                  }
                `}
                >
                  {selectedJours === plan.jours ? (
                    <>
                      <Check className="w-5 h-5" /> Durée choisie
                    </>
                  ) : (
                    'Choisir cette durée'
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Étape 2 & 3 : Paiement Wave / Orange Money et activation par l'Admin */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-lg border border-ardoise-gris/10 max-w-2xl mx-auto space-y-6">
        <div className="border-b border-ardoise-gris/10 pb-5">
          <h3 className="font-display font-black text-xl text-quasi-noir mb-2">
            2. Comment activer la 1ère page ? (Simple & Rapide)
          </h3>
          <p className="text-sm text-ardoise-gris leading-relaxed">
            L&apos;administrateur active directement votre annonce en 1ère page dès réception de votre demande :
          </p>
        </div>

        {/* Encadré Wave / Orange Money */}
        <div className="bg-sable-fond rounded-2xl p-5 border border-ardoise-gris/15 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-[#1423C4] rounded-xl flex items-center justify-center text-white font-black text-lg shadow-sm">
                W
              </div>
              <div className="w-11 h-11 bg-[#FF6600] rounded-xl flex items-center justify-center text-white font-black text-sm shadow-sm">
                OM
              </div>
              <div>
                <p className="text-xs font-bold text-ardoise-gris uppercase">
                  Numéro Wave & Orange Money
                </p>
                <p className="font-display text-2xl font-black text-quasi-noir">
                  +221 {ADMIN_PHONE_DISPLAY}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyNumber}
              className="inline-flex items-center gap-1.5 bg-white hover:bg-gray-50 text-quasi-noir border border-ardoise-gris/20 px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm transition-all"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emeraude" /> Numéro copié !
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copier {ADMIN_PHONE_DISPLAY}
                </>
              )}
            </button>
          </div>

          <div className="pt-3 border-t border-ardoise-gris/10 flex items-center justify-between text-sm">
            <span className="text-ardoise-gris font-medium">
              Montant pour <strong>{selectedPlan.label}</strong> :
            </span>
            <span className="font-display text-2xl font-black text-indigo-principal">
              {formatMontant(selectedPlan.montant)}
            </span>
          </div>
        </div>

        {/* Bouton WhatsApp d'activation */}
        <div className="space-y-3 pt-2">
          <a
            href={`https://wa.me/${ADMIN_WHATSAPP}?text=${messageWhatsApp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2.5 rounded-full bg-[#25D366] hover:brightness-105 text-white px-8 py-4 font-black text-base shadow-lg transition-all active:scale-95"
          >
            <MessageCircle className="w-6 h-6" />
            Demander la mise en 1ère page sur WhatsApp
          </a>

          <a
            href="tel:+221770362616"
            className="w-full flex items-center justify-center gap-2 rounded-full bg-sable-fond hover:bg-ardoise-gris/10 text-quasi-noir px-6 py-3 font-bold text-sm transition-colors"
          >
            <PhoneCall className="w-4 h-4 text-indigo-principal" />
            Ou appeler directement l&apos;administrateur : +221 77 036 26 16
          </a>
        </div>
      </div>
    </div>
  )
}
