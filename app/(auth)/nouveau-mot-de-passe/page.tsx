'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle2, Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const INPUT_CLASS =
  'w-full px-4 py-3.5 rounded-2xl bg-sable-fond/80 border border-slate-200/90 text-quasi-noir text-sm font-semibold placeholder:text-ardoise-gris/50 placeholder:font-normal outline-none transition-all focus:bg-white focus:border-indigo-principal focus:ring-4 focus:ring-indigo-principal/10'

export default function NouveauMotDePassePage() {
  const router = useRouter()
  const supabase = createClient()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [enCours, setEnCours] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [succes, setSucces] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setEnCours(true)
    setErreur(null)

    if (password.length < 6) {
      setErreur('Minimum 6 caractères requis.')
      setEnCours(false)
      return
    }

    if (password !== confirmPassword) {
      setErreur('Les deux mots de passe ne correspondent pas.')
      setEnCours(false)
      return
    }

    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setErreur('Lien expiré ou invalide. Refaites une demande.')
      setEnCours(false)
      return
    }

    setSucces(true)
    setEnCours(false)
    setTimeout(() => {
      router.push('/dashboard')
      router.refresh()
    }, 2000)
  }

  if (succes) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 pt-24 bg-architectural-grid">
        <div className="w-full max-w-md bg-white p-8 border border-emeraude/25 rounded-[32px] shadow-2xl text-center">
          <div className="w-14 h-14 bg-emeraude/15 text-emeraude rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="font-display text-2xl font-black mb-4 text-quasi-noir">
            Mot de passe mis à jour
          </h1>
          <Link
            href="/dashboard"
            className="btn-shimmer inline-block w-full rounded-2xl bg-indigo-principal text-white font-black py-3.5 text-sm shadow-lg"
          >
            Accéder à mon espace
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pt-26 pb-16 bg-architectural-grid">
      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl p-6 sm:p-9 border border-slate-200/80 rounded-[32px] shadow-2xl shadow-indigo-principal/8">
        <h1 className="font-display text-2xl sm:text-3xl font-black mb-5 text-center text-quasi-noir tracking-tight">
          Nouveau mot de passe
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5">
              Nouveau mot de passe *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${INPUT_CLASS} pr-12`}
                placeholder="6 caractères minimum"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Masquer' : 'Afficher'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-ardoise-gris hover:text-quasi-noir rounded-lg transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5">
              Confirmer *
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={INPUT_CLASS}
              placeholder="Retapez le mot de passe"
            />
          </div>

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
            {enCours ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Lock className="w-4 h-4 text-safran-accent" />
            )}
            {enCours ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </form>
      </div>
    </div>
  )
}
