'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Phone, Mail, Eye, EyeOff, Lock, ArrowRight, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { isEmailInput, normalizeSenegalPhone } from '@/lib/utils/phone'
import { resolvePhoneLoginEmail } from '@/app/actions/auth'

const INPUT_CLASS =
  'w-full px-4 py-3.5 rounded-2xl bg-sable-fond/80 border border-slate-200/90 text-quasi-noir text-sm font-semibold placeholder:text-ardoise-gris/50 placeholder:font-normal outline-none transition-all focus:bg-white focus:border-indigo-principal focus:ring-4 focus:ring-indigo-principal/10'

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
        mode === 'telephone' ? 'Entrez votre numéro de téléphone.' : 'Entrez votre adresse email.'
      )
      setEnCours(false)
      return
    }

    if (!isSupabaseConfigured()) {
      setErreur('Clés Supabase manquantes dans .env.local.')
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
          setErreur('Numéro invalide (ex: 77 123 45 67).')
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
        if (loginError.message === 'Invalid login credentials') {
          setErreur(
            mode === 'telephone'
              ? 'Numéro ou mot de passe incorrect.'
              : 'Email ou mot de passe incorrect.'
          )
        } else if (loginError.message === 'Email not confirmed') {
          setErreur('Veuillez confirmer votre compte.')
        } else {
          setErreur('Connexion impossible. Vérifiez vos identifiants.')
        }
        setEnCours(false)
        return
      }

      router.push('/dashboard')
      router.refresh()
    } catch {
      setErreur('Erreur réseau. Veuillez réessayer.')
      setEnCours(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pt-26 pb-16 relative overflow-hidden bg-architectural-grid">
      <div className="absolute -top-20 right-1/4 w-96 h-96 bg-indigo-principal/10 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-88 h-88 bg-safran-accent/12 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md bg-white/95 backdrop-blur-xl p-6 sm:p-9 border border-slate-200/80 rounded-[32px] shadow-2xl shadow-indigo-principal/8 relative z-10"
      >
        <div className="text-center mb-5">
          <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir tracking-tight">
            Connexion
          </h1>
          <p className="text-xs font-semibold text-ardoise-gris mt-1">
            Espace Propriétaire &amp; Agence
          </p>
        </div>

        {/* Sélecteur Téléphone / Email */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-sable-fond rounded-2xl mb-5 border border-slate-200/80 relative">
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
                className={`relative flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-black transition-colors cursor-pointer z-10 ${
                  active ? 'text-white' : 'text-ardoise-gris hover:text-quasi-noir'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="login-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-indigo-principal shadow-xs -z-10"
                  />
                )}
                {tab === 'telephone' ? (
                  <>
                    <Phone className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-safran-accent' : ''}`} />
                    <span>Téléphone</span>
                  </>
                ) : (
                  <>
                    <Mail className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-safran-accent' : ''}`} />
                    <span>Email</span>
                  </>
                )}
              </button>
            )
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence mode="wait" initial={false}>
            {mode === 'telephone' ? (
              <motion.div
                key="field-tel"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.16 }}
              >
                <label className="block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5">
                  Numéro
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
              </motion.div>
            ) : (
              <motion.div
                key="field-email"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.16 }}
              >
                <label className="block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={identifiant}
                  onChange={(e) => setIdentifiant(e.target.value)}
                  className={INPUT_CLASS}
                  placeholder="mamadou@exemple.com"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-black uppercase tracking-wider text-quasi-noir/80">
                Mot de passe
              </label>
              <Link
                href="/mot-de-passe-oublie"
                className="text-xs font-bold text-indigo-principal hover:underline"
              >
                Oublié ?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${INPUT_CLASS} pr-12`}
                placeholder="••••••••"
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

          {erreur && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-xs font-bold flex items-center justify-between gap-2">
              <span>{erreur}</span>
              <Link href="/mot-de-passe-oublie" className="underline shrink-0">
                Réinitialiser
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={enCours}
            className="btn-shimmer w-full rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white font-black py-3.5 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-principal/20 flex items-center justify-center gap-2 text-sm cursor-pointer mt-1"
          >
            {enCours ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Lock className="w-4 h-4 text-safran-accent" />
            )}
            {enCours ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-2xl bg-sable-fond hover:bg-indigo-50 border border-slate-200/80 text-quasi-noir hover:text-indigo-principal font-black text-xs transition-all"
          >
            <span>Créer un compte gratuit</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
