'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  PhoneCall,
} from 'lucide-react'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { normalizeSenegalPhone, isEmailInput } from '@/lib/utils/phone'
import { resolvePhoneLoginEmail } from '@/app/actions/auth'

const SUPPORT_WHATSAPP = '221770362616'
const SUPPORT_PHONE = '+221770362616'

const INPUT_CLASS =
  'w-full px-4 py-3.5 rounded-2xl bg-sable-fond/80 border border-slate-200/90 text-quasi-noir text-sm font-semibold placeholder:text-ardoise-gris/50 placeholder:font-normal outline-none transition-all focus:bg-white focus:border-indigo-principal focus:ring-4 focus:ring-indigo-principal/10'

export default function MotDePasseOubliePage() {
  const supabase = createClient()
  const [mode, setMode] = useState<'telephone' | 'email'>('telephone')
  const [identifiant, setIdentifiant] = useState('')
  const [enCours, setEnCours] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [resultat, setResultat] = useState<{
    type: 'email_sent' | 'whatsapp_ready'
    emailCible?: string
    displayPhone?: string
  } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setEnCours(true)
    setErreur(null)
    setResultat(null)

    const cleanInput = identifiant.trim()
    if (!cleanInput) {
      setErreur(
        mode === 'telephone' ? 'Entrez votre numéro de téléphone.' : 'Entrez votre adresse email.'
      )
      setEnCours(false)
      return
    }

    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/nouveau-mot-de-passe`

      if (mode === 'email' || isEmailInput(cleanInput)) {
        if (!isSupabaseConfigured()) {
          setErreur('Clés Supabase non configurées dans .env.local.')
          setEnCours(false)
          return
        }

        const { error } = await supabase.auth.resetPasswordForEmail(cleanInput, { redirectTo })
        if (error) {
          setErreur("Envoi impossible. Vérifiez l'email ou contactez-nous sur WhatsApp.")
          setEnCours(false)
          return
        }

        setResultat({ type: 'email_sent', emailCible: cleanInput })
        setEnCours(false)
        return
      }

      const normalized = normalizeSenegalPhone(cleanInput)
      if (!normalized.isValid) {
        setErreur('Numéro invalide (9 chiffres, ex: 77 123 45 67).')
        setEnCours(false)
        return
      }

      if (!isSupabaseConfigured()) {
        setResultat({ type: 'whatsapp_ready', displayPhone: normalized.display })
        setEnCours(false)
        return
      }

      const resolved = await resolvePhoneLoginEmail(cleanInput)
      if (resolved.hasRealEmail) {
        await supabase.auth.resetPasswordForEmail(resolved.email, { redirectTo })
        setResultat({
          type: 'email_sent',
          emailCible: resolved.email,
          displayPhone: normalized.display,
        })
      } else {
        setResultat({ type: 'whatsapp_ready', displayPhone: normalized.display })
      }
    } catch {
      setErreur('Erreur réseau. Utilisez le bouton WhatsApp ci-dessous.')
    } finally {
      setEnCours(false)
    }
  }

  const normalizedCurrent = normalizeSenegalPhone(identifiant)
  const phoneForWa = normalizedCurrent.isValid
    ? normalizedCurrent.display
    : identifiant || 'mon numéro'
  const waMessage = encodeURIComponent(
    `Bonjour TrouveTonAppart, j'ai oublié mon mot de passe. Mon numéro de compte est : ${phoneForWa}.`
  )

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pt-26 pb-16 bg-architectural-grid">
      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl p-6 sm:p-9 border border-slate-200/80 rounded-[32px] shadow-2xl shadow-indigo-principal/8">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-ardoise-gris hover:text-indigo-principal mb-5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Connexion
        </Link>

        <h1 className="font-display text-2xl sm:text-3xl font-black mb-4 text-quasi-noir tracking-tight">
          Mot de passe oublié
        </h1>

        <div className="grid grid-cols-2 gap-1.5 p-1 bg-sable-fond rounded-2xl mb-5 border border-slate-200/80">
          <button
            type="button"
            onClick={() => {
              setMode('telephone')
              setIdentifiant('')
              setErreur(null)
              setResultat(null)
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
              mode === 'telephone'
                ? 'bg-indigo-principal text-white shadow-xs'
                : 'text-ardoise-gris hover:text-quasi-noir'
            }`}
          >
            <Phone className="w-3.5 h-3.5 shrink-0" />
            <span>Téléphone</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('email')
              setIdentifiant('')
              setErreur(null)
              setResultat(null)
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
              mode === 'email'
                ? 'bg-indigo-principal text-white shadow-xs'
                : 'text-ardoise-gris hover:text-quasi-noir'
            }`}
          >
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>Email</span>
          </button>
        </div>

        {!resultat ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'telephone' ? (
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5">
                  Numéro du compte
                </label>
                <div className="flex items-center bg-sable-fond/80 border border-slate-200/90 rounded-2xl focus-within:bg-white focus-within:border-indigo-principal focus-within:ring-4 focus-within:ring-indigo-principal/10 overflow-hidden transition-all">
                  <span className="px-3.5 py-3.5 bg-slate-100/80 text-quasi-noir font-black text-xs border-r border-slate-200/80 select-none flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-indigo-principal/10 text-indigo-principal">
                      SN
                    </span>{' '}
                    +221
                  </span>
                  <input
                    type="tel"
                    required
                    value={identifiant}
                    onChange={(e) => setIdentifiant(e.target.value)}
                    className="w-full px-3.5 py-3.5 bg-transparent outline-none text-quasi-noir font-bold text-sm tracking-wide placeholder:font-normal placeholder:text-ardoise-gris/50"
                    placeholder="77 123 45 67"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5">
                  Email du compte
                </label>
                <input
                  type="email"
                  required
                  value={identifiant}
                  onChange={(e) => setIdentifiant(e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="mamadou@exemple.com"
                />
              </div>
            )}

            {erreur && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-xs font-bold">
                {erreur}
              </div>
            )}

            <button
              type="submit"
              disabled={enCours}
              className="btn-shimmer w-full rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white font-black py-3.5 text-sm disabled:opacity-70 transition-all shadow-lg shadow-indigo-principal/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              {enCours && <Loader2 className="w-4 h-4 animate-spin" />}
              {enCours ? 'Vérification...' : 'Récupérer mon accès'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {resultat.type === 'email_sent' && (
              <div className="p-4 bg-emeraude/10 border border-emeraude/25 rounded-2xl space-y-1">
                <div className="flex items-center gap-2 text-emeraude font-black text-sm">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Lien envoyé à {resultat.emailCible}</span>
                </div>
              </div>
            )}

            <div className="p-4 bg-sable-fond border border-slate-200 rounded-2xl space-y-3">
              <p className="text-xs font-bold text-quasi-noir">
                Assistance directe Admin (+221 77 036 26 16)
              </p>
              <a
                href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${waMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-black text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Réinitialiser par WhatsApp
              </a>
              <a
                href={`tel:${SUPPORT_PHONE}`}
                className="w-full py-2.5 px-4 rounded-xl bg-white border border-slate-200 text-quasi-noir font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5 text-indigo-principal" />
                Appeler le +221 77 036 26 16
              </a>
            </div>
          </div>
        )}

        {!resultat && (
          <div className="mt-6 pt-5 border-t border-slate-100">
            <a
              href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${waMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-2xl bg-[#25D366]/10 text-[#15803d] font-black text-xs flex items-center justify-center gap-2 hover:bg-[#25D366] hover:text-white transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Aide directe WhatsApp (+221 77 036 26 16)
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
