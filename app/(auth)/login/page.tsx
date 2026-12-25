'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Phone, Mail, Eye, EyeOff, Lock, HelpCircle, Sparkles, ArrowRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { isEmailInput, normalizeSenegalPhone } from '@/lib/utils/phone'
import { resolvePhoneLoginEmail } from '@/app/actions/auth'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()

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
      setErreur(
        mode === 'telephone'
          ? 'Veuillez entrer votre numéro de téléphone.'
          : 'Veuillez entrer votre adresse email.'
      )
      setEnCours(false)
      return
    }

    if (!isSupabaseConfigured()) {
      setErreur(
        'Configuration requise : Remplacez les clés Supabase dans .env.local, puis redémarrez npm run dev.'
      )
      setEnCours(false)
      return
    }

    try {
      let loginError: any = null

      if (isEmailInput(cleanInput)) {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanInput,
          password,
        })
        loginError = error
      } else {
        const normalized = normalizeSenegalPhone(cleanInput)
        if (!normalized.isValid) {
          setErreur('Numéro invalide. Entrez vos 9 chiffres (ex: 77 123 45 67).')
          setEnCours(false)
          return
        }

        const resolved = await resolvePhoneLoginEmail(cleanInput)
        const { error: firstTryError } = await supabase.auth.signInWithPassword({
          email: resolved.email,
          password,
        })

        if (firstTryError) {
          if (resolved.email !== normalized.syntheticEmail) {
            const { error: secondTryError } = await supabase.auth.signInWithPassword({
              email: normalized.syntheticEmail,
              password,
            })
            loginError = secondTryError
          } else {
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
    <div className="min-h-screen flex items-center justify-center p-4 pt-28 pb-16 relative overflow-hidden bg-architectural-grid">
      {/* Halos Aurora */}
      <div className="absolute -top-20 right-1/4 w-96 h-96 bg-indigo-principal/12 rounded-full blur-[110px] pointer-events-none animate-aurora" />
      <div className="absolute bottom-0 left-1/4 w-88 h-88 bg-safran-accent/15 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md bg-white/95 backdrop-blur-xl p-6 sm:p-10 border border-slate-200/80 rounded-[32px] shadow-2xl shadow-indigo-principal/10 relative z-10"
      >
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-50 text-indigo-principal text-xs font-black uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-safran-accent" /> Espace Propriétaire &amp; Agence
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir tracking-tight">
            Bon retour parmi nous
          </h1>
          <p className="text-sm text-ardoise-gris mt-1.5">
            Connectez-vous avec votre <strong>numéro +221</strong> ou votre email.
          </p>
        </div>

        {/* Sélecteur Téléphone / Email avec pilule coulissante Framer Motion */}
        <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-sable-fond rounded-2xl mb-6 border border-slate-200/80 relative">
          {(['telephone', 'email'] as const).map((tab) => {
            const active = mode === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMode(tab)
                  setIdentifiant('')
                  setErreur(null)
                }}
                className={`relative flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-sm font-black transition-colors cursor-pointer z-10 ${
                  active ? 'text-white' : 'text-ardoise-gris hover:text-quasi-noir'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="login-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-indigo-principal shadow-md -z-10"
                  />
                )}
                {tab === 'telephone' ? (
                  <>
                    <Phone className={`w-4 h-4 shrink-0 ${active ? 'text-safran-accent' : ''}`} />
                    <span>Par Numéro</span>
                  </>
                ) : (
                  <>
                    <Mail className={`w-4 h-4 shrink-0 ${active ? 'text-safran-accent' : ''}`} />
                    <span>Par Email</span>
                  </>
                )}
              </button>
            )
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <AnimatePresence mode="wait" initial={false}>
            {mode === 'telephone' ? (
              <motion.div
                key="field-tel"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
              >
                <label className="block text-sm font-bold text-quasi-noir mb-2">
                  Votre numéro de téléphone
                </label>
                <div className="flex items-center bg-sable-fond border border-slate-200 rounded-2xl focus-within:ring-2 focus-within:ring-indigo-principal focus-within:bg-white overflow-hidden transition-all">
                  <span className="px-3.5 py-3.5 bg-slate-100 text-quasi-noir font-black text-sm border-r border-slate-200 select-none flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-indigo-principal/10 text-indigo-principal">SN</span> +221
                  </span>
                  <input
                    type="tel"
                    required
                    value={identifiant}
                    onChange={(e) => setIdentifiant(e.target.value)}
                    className="w-full px-4 py-3.5 bg-transparent outline-none text-quasi-noir font-bold text-base tracking-wide placeholder:font-normal"
                    placeholder="77 123 45 67"
                  />
                </div>
                <p className="text-xs text-ardoise-gris mt-1.5">
                  Entrez vos 9 chiffres (77, 78, 76, 70, 75...).
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="field-email"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <label className="block text-sm font-bold text-quasi-noir mb-2">
                  Votre adresse email
                </label>
                <input
                  type="email"
                  required
                  value={identifiant}
                  onChange={(e) => setIdentifiant(e.target.value)}
                  className="w-full px-4 py-3.5 bg-sable-fond border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white outline-none transition-all text-quasi-noir font-medium"
                  placeholder="Ex: mamadou@exemple.com"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-bold text-quasi-noir">Mot de passe</label>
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
                className="w-full pl-4 pr-24 py-3.5 bg-sable-fond border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white outline-none transition-all text-quasi-noir"
                placeholder="Votre mot de passe"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-xs font-bold text-ardoise-gris hover:text-quasi-noir bg-white rounded-xl border border-slate-200 flex items-center gap-1 cursor-pointer"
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
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm font-medium"
            >
              <p>{erreur}</p>
              <Link
                href="/mot-de-passe-oublie"
                className="inline-block mt-2 text-xs font-bold text-red-800 underline hover:text-red-950"
              >
                Mot de passe oublié ? Récupérer mon accès →
              </Link>
            </motion.div>
          )}

          <motion.button
            type="submit"
            disabled={enCours}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className="btn-shimmer w-full rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white font-black py-4 disabled:opacity-70 disabled:cursor-not-allowed transition-colors shadow-lg shadow-indigo-principal/25 flex items-center justify-center gap-2 text-base cursor-pointer"
          >
            <Lock className="w-4 h-4 text-safran-accent" />
            {enCours ? 'Connexion en cours...' : 'Entrer dans mon espace'}
          </motion.button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center space-y-3">
          <p className="text-xs font-semibold text-ardoise-gris">
            Nouveau propriétaire ou agence immobilière ?
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-2xl bg-emeraude/12 text-emerald-800 font-black text-sm hover:bg-emeraude hover:text-white transition-all"
          >
            <span>Créer mon compte 100 % gratuit</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
