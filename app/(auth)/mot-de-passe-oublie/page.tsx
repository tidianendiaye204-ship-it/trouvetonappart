'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Phone, Mail, ArrowLeft, MessageCircle, CheckCircle2, PhoneCall } from 'lucide-react'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { normalizeSenegalPhone, isEmailInput } from '@/lib/utils/phone'
import { resolvePhoneLoginEmail } from '@/app/actions/auth'

const SUPPORT_WHATSAPP = '221770362616'
const SUPPORT_PHONE = '+221770362616'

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
        mode === 'telephone'
          ? 'Veuillez entrer votre numéro de téléphone.'
          : 'Veuillez entrer votre adresse email.'
      )
      setEnCours(false)
      return
    }

    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/nouveau-mot-de-passe`

      // Cas 1 : L'utilisateur a saisi une adresse email
      if (mode === 'email' || isEmailInput(cleanInput)) {
        if (!isSupabaseConfigured()) {
          setErreur(
            'Pour envoyer un email automatique, remplacez d\'abord "https://votre-projet.supabase.co" et "votre_cle_anon_publique" par vos vraies clés Supabase dans le fichier .env.local, puis redémarrez npm run dev.'
          )
          setEnCours(false)
          return
        }

        const { error } = await supabase.auth.resetPasswordForEmail(cleanInput, {
          redirectTo,
        })

        if (error) {
          setErreur("Impossible d'envoyer le lien. Vérifiez votre adresse email ou contactez-nous sur WhatsApp ci-dessous.")
          setEnCours(false)
          return
        }

        setResultat({
          type: 'email_sent',
          emailCible: cleanInput,
        })
        setEnCours(false)
        return
      }

      // Cas 2 : L'utilisateur a saisi son numéro de téléphone sénégalais
      const normalized = normalizeSenegalPhone(cleanInput)
      if (!normalized.isValid) {
        setErreur('Numéro invalide. Entrez les 9 chiffres de votre numéro (ex: 77 123 45 67).')
        setEnCours(false)
        return
      }

      if (!isSupabaseConfigured()) {
        setResultat({
          type: 'whatsapp_ready',
          displayPhone: normalized.display,
        })
        setEnCours(false)
        return
      }

      const resolved = await resolvePhoneLoginEmail(cleanInput)

      // Si ce numéro est lié à une vraie adresse email, on lui envoie aussi le lien par email automatiquement
      if (resolved.hasRealEmail) {
        await supabase.auth.resetPasswordForEmail(resolved.email, {
          redirectTo,
        })
        setResultat({
          type: 'email_sent',
          emailCible: resolved.email,
          displayPhone: normalized.display,
        })
      } else {
        setResultat({
          type: 'whatsapp_ready',
          displayPhone: normalized.display,
        })
      }
    } catch {
      setErreur('Une erreur est survenue. Vous pouvez nous écrire directement sur WhatsApp ci-dessous.')
    } finally {
      setEnCours(false)
    }
  }

  const normalizedCurrent = normalizeSenegalPhone(identifiant)
  const phoneForWa = normalizedCurrent.isValid ? normalizedCurrent.display : identifiant || 'mon numéro'
  const waMessage = encodeURIComponent(
    `Bonjour l'équipe TrouveTonAppart, j'ai oublié mon mot de passe propriétaire. Mon numéro de compte est : ${phoneForWa}. Pouvez-vous m'aider à créer un nouveau mot de passe ?`
  )

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pt-24 pb-12">
      <div className="w-full max-w-md bg-white p-6 sm:p-10 border border-ardoise-gris/10 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-safran-accent/10 rounded-bl-full -z-10" />

        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ardoise-gris hover:text-indigo-principal mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à la connexion
        </Link>

        <h1 className="font-display text-2xl sm:text-3xl font-black mb-2 text-quasi-noir tracking-tight">
          Mot de passe oublié ?
        </h1>
        <p className="text-sm text-ardoise-gris mb-6 leading-relaxed">
          Pas d'inquiétude, cela arrive à tout le monde ! Choisissez comment récupérer votre accès :
        </p>

        {/* Sélecteur Téléphone / Email */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-sable-fond rounded-2xl mb-6 border border-ardoise-gris/15">
          <button
            type="button"
            onClick={() => {
              setMode('telephone')
              setIdentifiant('')
              setErreur(null)
              setResultat(null)
            }}
            className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-sm font-bold transition-all ${
              mode === 'telephone'
                ? 'bg-indigo-principal text-white shadow-md'
                : 'text-ardoise-gris hover:text-quasi-noir'
            }`}
          >
            <Phone className="w-4 h-4 shrink-0" />
            <span>Par Numéro</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('email')
              setIdentifiant('')
              setErreur(null)
              setResultat(null)
            }}
            className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-sm font-bold transition-all ${
              mode === 'email'
                ? 'bg-indigo-principal text-white shadow-md'
                : 'text-ardoise-gris hover:text-quasi-noir'
            }`}
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span>Par Email</span>
          </button>
        </div>

        {!resultat ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'telephone' ? (
              <div>
                <label className="block text-sm font-bold text-quasi-noir mb-2">
                  Entrez votre numéro de téléphone
                </label>
                <div className="flex items-center bg-sable-fond border border-ardoise-gris/30 rounded-xl focus-within:ring-2 focus-within:ring-indigo-principal focus-within:border-indigo-principal overflow-hidden transition-all">
                  <span className="px-3.5 py-3.5 bg-ardoise-gris/10 text-quasi-noir font-bold text-sm border-r border-ardoise-gris/20 select-none flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-indigo-principal/10 text-indigo-principal">SN</span> +221
                  </span>
                  <input
                    type="tel"
                    required
                    value={identifiant}
                    onChange={(e) => setIdentifiant(e.target.value)}
                    className="w-full px-4 py-3.5 bg-transparent outline-none text-quasi-noir font-semibold text-base tracking-wide placeholder:font-normal"
                    placeholder="77 123 45 67"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-bold text-quasi-noir mb-2">
                  Entrez votre adresse email
                </label>
                <input
                  type="email"
                  required
                  value={identifiant}
                  onChange={(e) => setIdentifiant(e.target.value)}
                  className="w-full px-4 py-3.5 bg-sable-fond border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal focus:border-indigo-principal outline-none transition-all text-quasi-noir"
                  placeholder="Ex: mamadou@exemple.com"
                />
              </div>
            )}

            {erreur && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
                {erreur}
              </div>
            )}

            <button
              type="submit"
              disabled={enCours}
              className="w-full rounded-full bg-indigo-principal text-white font-bold py-4 hover:brightness-110 disabled:opacity-70 transition-all shadow-md active:scale-[0.98]"
            >
              {enCours ? 'Vérification en cours...' : 'Récupérer mon mot de passe'}
            </button>
          </form>
        ) : (
          <div className="space-y-5">
            {resultat.type === 'email_sent' && (
              <div className="p-5 bg-emeraude/10 border border-emeraude/20 rounded-2xl text-quasi-noir space-y-2">
                <div className="flex items-center gap-2 text-emeraude font-bold text-base">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Lien envoyé par email !</span>
                </div>
                <p className="text-sm text-ardoise-gris leading-relaxed">
                  Un message a été envoyé à <strong>{resultat.emailCible}</strong>. Ouvrez-le et cliquez sur le bouton pour choisir votre nouveau mot de passe.
                </p>
              </div>
            )}

            <div className="p-5 bg-green-50 border border-green-200 rounded-2xl space-y-4">
              <h3 className="font-bold text-green-900 text-base">
                Récupération rapide par WhatsApp (Sénégal)
              </h3>
              <p className="text-sm text-green-800 leading-relaxed">
                {resultat.type === 'whatsapp_ready'
                  ? `Votre compte est enregistré avec le numéro ${resultat.displayPhone}. Cliquez sur le bouton vert ci-dessous pour recevoir votre nouveau mot de passe sur WhatsApp :`
                  : "Si vous n'avez plus accès à votre email, cliquez ci-dessous pour qu'on réinitialise votre mot de passe sur WhatsApp :"}
              </p>
              <a
                href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${waMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-full bg-green-600 hover:bg-green-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                Demander mon nouveau mot de passe sur WhatsApp
              </a>
              <a
                href={`tel:${SUPPORT_PHONE}`}
                className="w-full py-3 px-4 rounded-full bg-white border border-green-300 text-green-800 font-bold text-sm flex items-center justify-center gap-2 hover:bg-green-100 transition-all"
              >
                <PhoneCall className="w-4 h-4" />
                Ou appeler l'assistance : +221 77 036 26 16
              </a>
            </div>
          </div>
        )}

        {/* Aide directe WhatsApp toujours visible en bas */}
        {!resultat && (
          <div className="mt-8 pt-6 border-t border-ardoise-gris/10">
            <p className="text-xs text-center text-ardoise-gris mb-3 font-medium">
              Besoin d'aide immédiate sans attendre ?
            </p>
            <a
              href={`https://wa.me/${SUPPORT_WHATSAPP}?text=${waMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-full bg-green-50 text-green-700 border border-green-200 font-bold text-xs flex items-center justify-center gap-2 hover:bg-green-100 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Nous écrire sur WhatsApp (+221 77 036 26 16)
            </a>
          </div>
        )}
      </div>
    </div>
  )
}

