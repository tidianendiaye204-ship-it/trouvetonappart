'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Phone, Mail, Eye, EyeOff, Lock, HelpCircle } from 'lucide-react'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { isEmailInput, normalizeSenegalPhone } from '@/lib/utils/phone'
import { resolvePhoneLoginEmail } from '@/app/actions/auth'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()

  // Par défaut au Sénégal, la connexion par numéro de téléphone est mise en avant
  const [mode, setMode] = useState<'telephone' | 'email'>('telephone')
  const [identifiant, setIdentifiant] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, setEnCours] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setEnCours(true)
    setErreur(null)

    const cleanInput = identifiant.trim()
    if (!cleanInput) {
      setErreur(mode === 'telephone' ? 'Veuillez entrer votre numéro de téléphone.' : 'Veuillez entrer votre adresse email.')
      setEnCours(false)
      return
    }

    if (!isSupabaseConfigured()) {
      setErreur(
        'Configuration requise : Remplacez "https://votre-projet.supabase.co" et "votre_cle_anon_publique" par vos vraies clés Supabase dans le fichier .env.local, puis redémarrez npm run dev.'
      )
      setEnCours(false)
      return
    }

    try {
      let loginError: any = null

      // Si l'utilisateur a entré un email (contient @)
      if (isEmailInput(cleanInput)) {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanInput,
          password,
        })
        loginError = error
      } else {
        // Connexion par numéro de téléphone sénégalais
        const normalized = normalizeSenegalPhone(cleanInput)
        if (!normalized.isValid) {
          setErreur('Numéro invalide. Entrez vos 9 chiffres (ex: 77 123 45 67).')
          setEnCours(false)
          return
        }

        // 1. Résoudre l'email associé à ce numéro (soit compte créé par numéro, soit profil existant)
        const resolved = await resolvePhoneLoginEmail(cleanInput)
        const { error: firstTryError } = await supabase.auth.signInWithPassword({
          email: resolved.email,
          password,
        })

        if (firstTryError) {
          // 2. Fallback : essayer l'email synthétique direct si différent
          if (resolved.email !== normalized.syntheticEmail) {
            const { error: secondTryError } = await supabase.auth.signInWithPassword({
              email: normalized.syntheticEmail,
              password,
            })
            loginError = secondTryError
          } else {
            // 3. Fallback : essayer l'authentification Phone native de Supabase si activée
            const { error: phoneTryError } = await supabase.auth.signInWithPassword({
              phone: normalized.international,
              password,
            })
            loginError = phoneTryError ? firstTryError : null
          }
        }
      }

      if (loginError) {
        let errorMessage = loginError.message
        if (errorMessage === 'Invalid login credentials') {
          errorMessage =
            mode === 'telephone'
              ? 'Numéro de téléphone ou mot de passe incorrect. Vérifiez vos chiffres ou cliquez sur « Mot de passe oublié ? ».'
              : 'Adresse email ou mot de passe incorrect.'
        } else if (errorMessage === 'Email not confirmed') {
          errorMessage = 'Veuillez confirmer votre compte avant de vous connecter.'
        } else {
          errorMessage = 'Impossible de se connecter. Vérifiez votre numéro/email et votre mot de passe.'
        }

        setErreur(errorMessage)
        setEnCours(false)
        return
      }

      router.push('/dashboard')
      router.refresh()
    } catch {
      setErreur('Une erreur est survenue lors de la connexion. Veuillez réessayer.')
      setEnCours(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pt-24 pb-12">
      <div className="w-full max-w-md bg-white p-6 sm:p-10 border border-ardoise-gris/10 rounded-3xl shadow-xl relative overflow-hidden">
        {/* Éléments décoratifs */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-principal/5 rounded-bl-full -z-10" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-safran-accent/5 rounded-tr-full -z-10" />

        <h1 className="font-display text-2xl sm:text-3xl font-black mb-2 text-center text-quasi-noir tracking-tight">
          Connexion Propriétaire
        </h1>
        <p className="text-center text-sm text-ardoise-gris mb-6">
          Connectez-vous simplement avec votre <strong>numéro de téléphone</strong> ou votre email.
        </p>

        {/* Sélecteur Téléphone / Email */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-sable-fond rounded-2xl mb-6 border border-ardoise-gris/15">
          <button
            type="button"
            onClick={() => {
              setMode('telephone')
              setIdentifiant('')
              setErreur(null)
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

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          {mode === 'telephone' ? (
            <div>
              <label className="block text-sm font-bold text-quasi-noir mb-2">
                Votre numéro de téléphone
              </label>
              <div className="flex items-center bg-sable-fond border border-ardoise-gris/30 rounded-xl focus-within:ring-2 focus-within:ring-indigo-principal focus-within:border-indigo-principal overflow-hidden transition-all">
                <span className="px-3.5 py-3.5 bg-ardoise-gris/10 text-quasi-noir font-bold text-sm border-r border-ardoise-gris/20 select-none flex items-center gap-1.5 shrink-0">
                  <span>🇸🇳</span> +221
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
              <p className="text-xs text-ardoise-gris mt-1.5">
                Entrez les 9 chiffres de votre numéro (77, 78, 76, 70...).
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-bold text-quasi-noir mb-2">
                Votre adresse email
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

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-bold text-quasi-noir">
                Mot de passe
              </label>
              <Link
                href="/mot-de-passe-oublie"
                className="text-xs font-bold text-indigo-principal hover:underline flex items-center gap-1"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Mot de passe oublié ?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-4 pr-24 py-3.5 bg-sable-fond border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal focus:border-indigo-principal outline-none transition-all text-quasi-noir"
                placeholder="Entrez votre mot de passe"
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

          {erreur && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
              <p>{erreur}</p>
              <Link
                href="/mot-de-passe-oublie"
                className="inline-block mt-2 text-xs font-bold text-red-800 underline hover:text-red-950"
              >
                Vous avez oublié votre mot de passe ? Cliquez ici pour le récupérer
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={enCours}
            className="w-full rounded-full bg-indigo-principal text-white font-bold py-4 hover:brightness-110 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-md active:scale-[0.98] mt-4 flex items-center justify-center gap-2 text-base"
          >
            <Lock className="w-4 h-4" />
            {enCours ? 'Connexion en cours...' : 'Entrer dans mon espace'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-ardoise-gris/10 text-center space-y-3">
          <p className="text-sm text-ardoise-gris">
            Vous êtes un nouveau propriétaire ?
          </p>
          <Link
            href="/signup"
            className="inline-block w-full py-3 px-4 rounded-full bg-emeraude/10 text-emeraude font-bold text-sm hover:bg-emeraude/20 transition-colors"
          >
            Créer mon compte gratuitement avec mon numéro
          </Link>
        </div>
      </div>
    </div>
  )
}
