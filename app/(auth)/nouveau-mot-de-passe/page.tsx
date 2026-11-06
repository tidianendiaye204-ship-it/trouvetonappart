'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, CheckCircle2, Lock } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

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
      setErreur('Votre nouveau mot de passe doit contenir au moins 6 caractères ou chiffres.')
      setEnCours(false)
      return
    }

    if (password !== confirmPassword) {
      setErreur('Les deux mots de passe ne sont pas identiques. Cliquez sur « Voir » pour vérifier.')
      setEnCours(false)
      return
    }

    const { error } = await supabase.auth.updateUser({
      password,
    })

    if (error) {
      setErreur(
        'Le lien a expiré ou est invalide. Veuillez refaire une demande sur la page « Mot de passe oublié ».'
      )
      setEnCours(false)
      return
    }

    setSucces(true)
    setEnCours(false)
    setTimeout(() => {
      router.push('/dashboard')
      router.refresh()
    }, 2500)
  }

  if (succes) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 pt-24">
        <div className="w-full max-w-md bg-white p-8 sm:p-10 border border-emeraude/20 rounded-3xl shadow-xl text-center">
          <div className="w-16 h-16 bg-emeraude/10 text-emeraude rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="font-display text-2xl font-black mb-3 text-quasi-noir">
            Mot de passe changé !
          </h1>
          <p className="text-sm text-ardoise-gris mb-6">
            Votre nouveau mot de passe a bien été enregistré. Redirection vers votre espace propriétaire...
          </p>
          <Link
            href="/dashboard"
            className="inline-block w-full rounded-full bg-indigo-principal text-white font-bold py-3.5 hover:brightness-110 transition-all shadow-md"
          >
            Aller à mon tableau de bord
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pt-24 pb-12">
      <div className="w-full max-w-md bg-white p-6 sm:p-10 border border-ardoise-gris/10 rounded-3xl shadow-xl relative overflow-hidden">
        <h1 className="font-display text-2xl sm:text-3xl font-black mb-2 text-center text-quasi-noir tracking-tight">
          Nouveau mot de passe
        </h1>
        <p className="text-center text-sm text-ardoise-gris mb-6">
          Choisissez un nouveau mot de passe simple à retenir (au moins 6 lettres ou chiffres).
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-quasi-noir mb-2">
              1. Nouveau mot de passe *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-4 pr-24 py-3.5 bg-sable-fond border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal outline-none text-quasi-noir"
                placeholder="Ex: 123456 ou monmotdepasse"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-xs font-bold text-ardoise-gris hover:text-quasi-noir bg-white/80 rounded-lg border border-ardoise-gris/15 flex items-center gap-1"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" /> Cacher
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Voir
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-quasi-noir mb-2">
              2. Répétez le mot de passe *
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3.5 bg-sable-fond border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal outline-none text-quasi-noir"
              placeholder="Retapez le même mot de passe"
            />
          </div>

          {erreur && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
              {erreur}
            </div>
          )}

          <button
            type="submit"
            disabled={enCours}
            className="w-full rounded-full bg-indigo-principal text-white font-bold py-4 hover:brightness-110 disabled:opacity-70 transition-all shadow-md flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {enCours ? 'Enregistrement...' : 'Enregistrer mon nouveau mot de passe'}
          </button>
        </form>
      </div>
    </div>
  )
}

