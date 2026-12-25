'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, CreditCard, Loader2, Mail, Phone, Plus, Save, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const INPUT_CLASS =
  'w-full px-4 py-3 rounded-2xl bg-sable-fond/80 border border-slate-200/90 text-quasi-noir text-sm font-semibold placeholder:text-ardoise-gris/50 placeholder:font-normal outline-none transition-all focus:bg-white focus:border-indigo-principal focus:ring-4 focus:ring-indigo-principal/10'

const LABEL_CLASS = 'block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5'

export default function NouveauLocatairePage() {
  const [loading, setLoading] = useState(false)
  const [showOptional, setShowOptional] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error('Session expirée.')

      const prenom = formData.get('prenom') as string
      const nom = formData.get('nom') as string
      const telephone = formData.get('telephone') as string
      const email = (formData.get('email') as string) || null
      const cni = (formData.get('cni') as string) || null
      const notes = (formData.get('notes') as string) || null

      const { error: insertError } = await supabase.from('locataires').insert({
        proprietaire_id: user.id,
        prenom,
        nom,
        telephone,
        email,
        cni,
        notes,
      })

      if (insertError) throw insertError

      router.push('/locataires')
      router.refresh()
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'enregistrement.")
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8 space-y-5">
      <Link
        href="/locataires"
        className="text-ardoise-gris hover:text-indigo-principal inline-flex items-center gap-2 text-sm font-bold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Mes locataires
      </Link>

      <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
        Nouveau locataire
      </h1>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-8">
        {error && (
          <div className="mb-5 p-3.5 bg-red-50 text-red-700 border border-red-100 rounded-2xl text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prenom" className={LABEL_CLASS}>
                Prénom *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  id="prenom"
                  name="prenom"
                  required
                  className={`${INPUT_CLASS} pl-10`}
                  placeholder="Mamadou"
                />
              </div>
            </div>

            <div>
              <label htmlFor="nom" className={LABEL_CLASS}>
                Nom *
              </label>
              <input
                type="text"
                id="nom"
                name="nom"
                required
                className={INPUT_CLASS}
                placeholder="Diop"
              />
            </div>
          </div>

          <div>
            <label htmlFor="telephone" className={LABEL_CLASS}>
              Téléphone WhatsApp *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="tel"
                id="telephone"
                name="telephone"
                required
                className={`${INPUT_CLASS} pl-10`}
                placeholder="77 123 45 67"
              />
            </div>
          </div>

          {!showOptional ? (
            <button
              type="button"
              onClick={() => setShowOptional(true)}
              className="inline-flex items-center gap-1 text-xs font-bold text-ardoise-gris hover:text-indigo-principal transition-colors cursor-pointer pt-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Ajouter CNI, email ou note (optionnel)
            </button>
          ) : (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cni" className={LABEL_CLASS}>
                    N° CNI / Passeport
                  </label>
                  <div className="relative">
                    <CreditCard className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      id="cni"
                      name="cni"
                      className={`${INPUT_CLASS} pl-10`}
                      placeholder="1 234 1990 00123"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className={LABEL_CLASS}>
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className={`${INPUT_CLASS} pl-10`}
                      placeholder="mamadou@email.com"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="notes" className={LABEL_CLASS}>
                  Note
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  rows={2}
                  className={`${INPUT_CLASS} resize-none`}
                  placeholder="Profession, garant..."
                />
              </div>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="btn-shimmer w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-principal hover:bg-indigo-800 text-white px-7 py-3.5 rounded-2xl text-sm font-black transition-all active:scale-98 shadow-lg shadow-indigo-principal/20 disabled:opacity-70 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
