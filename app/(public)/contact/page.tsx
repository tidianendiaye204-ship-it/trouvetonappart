'use client'

import { CheckCircle2, Loader2, Mail, MapPin, MessageCircle, Phone, Send, User } from 'lucide-react'
import { useState } from 'react'
import { submitContactSite } from '@/app/actions/contact'

const INPUT_CLASS =
  'w-full px-4 py-3 rounded-2xl bg-sable-fond/80 border border-slate-200/90 text-quasi-noir text-sm font-semibold placeholder:text-ardoise-gris/50 placeholder:font-normal outline-none transition-all focus:bg-white focus:border-indigo-principal focus:ring-4 focus:ring-indigo-principal/10'

const LABEL_CLASS = 'block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5'

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMsg('')

    const formData = new FormData(e.currentTarget)
    const result = await submitContactSite(formData)

    setIsSubmitting(false)

    if (result.success) {
      setIsSuccess(true)
      const form = e.target as HTMLFormElement
      form.reset()
      setTimeout(() => setIsSuccess(false), 5000)
    } else {
      setErrorMsg(result.error || 'Une erreur est survenue.')
    }
  }

  return (
    <div className="min-h-screen bg-sable-fond pt-28 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-display font-black text-quasi-noir tracking-tight">
            Aide &amp; <span className="text-indigo-principal">Contact</span>
          </h1>
          <p className="text-sm text-ardoise-gris mt-1.5">
            Une question ou besoin d&apos;aide pour publier votre bien au Sénégal ?
          </p>
        </div>

        {/* Bandeau direct compact 3 colonnes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <a
            href="https://wa.me/221770362616"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs hover:border-[#25D366] transition-all flex items-center gap-3.5"
          >
            <div className="w-11 h-11 bg-[#25D366]/12 text-[#15803d] rounded-xl flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-ardoise-gris">
                WhatsApp Direct
              </p>
              <p className="text-sm font-black text-quasi-noir truncate">+221 77 036 26 16</p>
            </div>
          </a>

          <a
            href="tel:+221785161862"
            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs hover:border-indigo-principal/40 transition-all flex items-center gap-3.5"
          >
            <div className="w-11 h-11 bg-indigo-50 text-indigo-principal rounded-xl flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-ardoise-gris">
                Appels
              </p>
              <p className="text-sm font-black text-quasi-noir truncate">+221 78 516 18 62</p>
            </div>
          </a>

          <a
            href="mailto:yagoubatoure4@gmail.com"
            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs hover:border-indigo-principal/40 transition-all flex items-center gap-3.5"
          >
            <div className="w-11 h-11 bg-indigo-50 text-indigo-principal rounded-xl flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-ardoise-gris">
                Email • Dakar
              </p>
              <p className="text-sm font-black text-quasi-noir truncate">
                yagoubatoure4@gmail.com
              </p>
            </div>
          </a>
        </div>

        {/* Formulaire épuré */}
        <div className="bg-white rounded-3xl p-6 sm:p-9 shadow-sm border border-slate-200/80">
          {errorMsg && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-100 text-red-700 rounded-2xl text-xs font-bold">
              {errorMsg}
            </div>
          )}

          {isSuccess && (
            <div className="mb-5 p-4 bg-emeraude/10 border border-emeraude/25 text-emeraude rounded-2xl flex items-center gap-2.5 text-sm font-bold">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              Message envoyé. Nous vous répondrons rapidement.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className={LABEL_CLASS}>
                  Nom *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    className={`${INPUT_CLASS} pl-10`}
                    placeholder="Mamadou Ndiaye"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className={LABEL_CLASS}>
                  Email *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    className={`${INPUT_CLASS} pl-10`}
                    placeholder="mamadou@exemple.com"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="subject" className={LABEL_CLASS}>
                Sujet *
              </label>
              <select
                id="subject"
                name="subject"
                required
                defaultValue=""
                className={`${INPUT_CLASS} cursor-pointer`}
              >
                <option value="" disabled>
                  Choisir un sujet...
                </option>
                <option value="Question sur un bien">Question sur un bien</option>
                <option value="Aide publication">Aide à la publication</option>
                <option value="Problème technique">Problème technique</option>
                <option value="Demande de partenariat">Partenariat / Agence</option>
                <option value="Autre">Autre</option>
              </select>
            </div>

            <div>
              <label htmlFor="message" className={LABEL_CLASS}>
                Message *
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                required
                className={`${INPUT_CLASS} resize-none`}
                placeholder="Votre message..."
              />
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-ardoise-gris">
                <MapPin className="w-3.5 h-3.5 text-indigo-principal" /> Dakar, Sénégal
              </span>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-shimmer w-full sm:w-auto bg-indigo-principal hover:bg-indigo-800 text-white px-7 py-3.5 rounded-2xl text-sm font-black flex items-center justify-center gap-2 transition-all disabled:opacity-70 shadow-lg shadow-indigo-principal/20 cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Envoyer</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
