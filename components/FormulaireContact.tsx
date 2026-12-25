'use client'

import { useState } from 'react'
import { Turnstile } from '@marsidev/react-turnstile'
import { submitContact } from '@/app/actions/contact'
import { CheckCircle2, Loader2, Phone, Send, ShieldCheck, User } from 'lucide-react'

const INPUT_STYLE =
  'w-full rounded-2xl bg-sable-fond/80 border border-slate-200/90 px-4 py-3 text-sm font-semibold text-quasi-noir placeholder:text-ardoise-gris/50 placeholder:font-normal outline-none transition-all focus:bg-white focus:border-indigo-principal focus:ring-4 focus:ring-indigo-principal/10'

export default function FormulaireContact({ bienId }: { bienId: string }) {
  const [envoye, setEnvoye] = useState(false)
  const [enCours, setEnCours] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(false)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  const isDev = process.env.NODE_ENV === 'development'
  const siteKey = isDev ? '1x00000000000000000000AA' : process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

  async function clientAction(formData: FormData) {
    const lastSendTime = sessionStorage.getItem('lastContactSendTime')
    if (lastSendTime) {
      const timeSinceLastSend = Date.now() - parseInt(lastSendTime, 10)
      if (timeSinceLastSend < 60000) {
        setErreur('Veuillez patienter une minute avant un nouvel envoi.')
        return
      }
    }

    if (cooldown) {
      setErreur('Veuillez patienter une minute avant un nouvel envoi.')
      return
    }

    setEnCours(true)
    setErreur(null)

    formData.append('bienId', bienId)
    if (captchaToken) {
      formData.append('cf-turnstile-response', captchaToken)
    }

    const result = await submitContact(formData)
    setEnCours(false)

    if (!result.success) {
      setErreur(result.error || 'Une erreur est survenue, réessayez.')
      return
    }

    sessionStorage.setItem('lastContactSendTime', Date.now().toString())
    setCooldown(true)
    setTimeout(() => setCooldown(false), 60000)
    setEnvoye(true)
  }

  if (envoye) {
    return (
      <div className="rounded-2xl bg-emeraude/10 border border-emeraude/25 p-5 text-emeraude font-bold text-sm flex items-center justify-center gap-2 text-center">
        <CheckCircle2 className="w-5 h-5 shrink-0" />
        Demande transmise au propriétaire.
      </div>
    )
  }

  return (
    <form action={clientAction} className="space-y-3.5">
      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label className="block text-[11px] font-black uppercase tracking-wider text-quasi-noir/80 mb-1">
          Votre nom *
        </label>
        <div className="relative">
          <User className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            required
            name="nom"
            className={`${INPUT_STYLE} pl-10`}
            placeholder="Mamadou Diop"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-black uppercase tracking-wider text-quasi-noir/80 mb-1">
          Téléphone *
        </label>
        <div className="relative">
          <Phone className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            required
            type="tel"
            name="telephone"
            className={`${INPUT_STYLE} pl-10`}
            placeholder="77 123 45 67"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-black uppercase tracking-wider text-quasi-noir/80 mb-1">
          Message (optionnel)
        </label>
        <textarea
          name="message"
          rows={2}
          className={`${INPUT_STYLE} resize-none`}
          placeholder="Disponibilité pour une visite..."
        />
      </div>

      {siteKey && (
        <div className="flex justify-center pt-1">
          <Turnstile
            siteKey={siteKey}
            onSuccess={(token) => setCaptchaToken(token)}
            options={{ theme: 'light', size: 'flexible' }}
            onError={(e) => console.error('Turnstile error', e)}
          />
        </div>
      )}

      {erreur && (
        <p className="text-red-600 text-xs font-bold bg-red-50 border border-red-100 p-3 rounded-xl">
          {erreur}
        </p>
      )}

      <button
        type="submit"
        disabled={enCours || cooldown}
        className="btn-shimmer w-full rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white px-4 py-3.5 text-sm font-black disabled:opacity-50 transition-all shadow-md active:scale-[0.98] flex justify-center items-center gap-2 cursor-pointer"
      >
        {enCours ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Envoi...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Être rappelé
          </>
        )}
      </button>

      <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-ardoise-gris pt-1">
        <ShieldCheck className="w-3.5 h-3.5 text-emeraude" />
        Contact direct propriétaire • Sans frais
      </div>
    </form>
  )
}
