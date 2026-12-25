'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  User,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
  Gift,
  ArrowRight,
  Loader2,
  Plus,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { normalizeSenegalPhone } from '@/lib/utils/phone'

const INPUT_CLASS =
  'w-full px-4 py-3.5 rounded-2xl bg-sable-fond/80 border border-slate-200/90 text-quasi-noir text-sm font-semibold placeholder:text-ardoise-gris/50 placeholder:font-normal outline-none transition-all focus:bg-white focus:border-indigo-principal focus:ring-4 focus:ring-indigo-principal/10'

export default function SignupPage() {
  const router = useRouter()
  const supabase = createClient()
  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [email, setEmail] = useState('')
  const [afficherEmail, setAfficherEmail] = useState(false)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [enCours, setEnCours] = useState(false)
  const [succes, setSucces] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setEnCours(true)
    setErreur(null)

    if (!nom.trim()) {
      setErreur('Entrez votre nom ou celui de votre agence.')
      setEnCours(false)
      return
    }

    const normalizedPhone = normalizeSenegalPhone(telephone)
    if (!normalizedPhone.isValid) {
      setErreur('Numéro sénégalais invalide (9 chiffres, ex: 77 123 45 67).')
      setEnCours(false)
      return
    }

    if (password.length < 6) {
      setErreur('Mot de passe trop court (6 caractères minimum).')
      setEnCours(false)
      return
    }

    if (!isSupabaseConfigured()) {
      setErreur('Clés Supabase manquantes dans .env.local.')
      setEnCours(false)
      return
    }

    const authEmail = email.trim() ? email.trim() : normalizedPhone.syntheticEmail

    const { data, error } = await supabase.auth.signUp({
      email: authEmail,
      password,
      options: {
        data: {
          nom: nom.trim(),
          telephone: normalizedPhone.international,
        },
      },
    })

    if (error) {
      if (error.message.includes('User already registered')) {
        setErreur('Ce numéro ou email possède déjà un compte.')
      } else if (error.message.includes('Password should be at least')) {
        setErreur('Minimum 6 caractères pour le mot de passe.')
      } else {
        setErreur("Erreur lors de l'inscription. Réessayez.")
      }
      setEnCours(false)
      return
    }

    if (data.user) {
      await supabase
        .from('profiles')
        .update({
          nom: nom.trim(),
          telephone: normalizedPhone.international,
        })
        .eq('id', data.user.id)
    }

    if (data.session) {
      router.push('/dashboard')
      router.refresh()
      return
    }

    setSucces(true)
    setEnCours(false)
  }

  if (succes) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center p-4 pt-24 bg-architectural-grid">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md bg-white p-8 sm:p-9 border border-emeraude/25 rounded-[32px] shadow-2xl text-center"
        >
          <div className="w-14 h-14 bg-emeraude/15 text-emeraude rounded-2xl flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="font-display text-2xl font-black mb-2 text-quasi-noir">Compte créé</h1>
          <p className="mb-6 text-ardoise-gris text-sm">
            Connectez-vous avec le <strong>{normalizeSenegalPhone(telephone).display}</strong>.
          </p>
          <Link
            href="/login"
            className="btn-shimmer inline-flex items-center justify-center gap-2 w-full rounded-2xl bg-indigo-principal text-white font-black py-3.5 text-sm shadow-lg"
          >
            Se connecter <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pt-26 pb-16 relative overflow-hidden bg-architectural-grid">
      <div className="absolute -top-20 left-1/4 w-96 h-96 bg-emeraude/10 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-principal/10 rounded-full blur-[110px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md bg-white/95 backdrop-blur-xl p-6 sm:p-9 border border-slate-200/80 rounded-[32px] shadow-2xl shadow-indigo-principal/8 relative z-10"
      >
        <div className="text-center mb-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emeraude/15 text-emerald-800 text-[11px] font-black uppercase tracking-wider mb-2.5">
            <Gift className="w-3.5 h-3.5 text-emeraude" /> 100 % Gratuit
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir tracking-tight">
            Créer un compte
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5">
              Nom ou agence *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                className={`${INPUT_CLASS} pl-10`}
                placeholder="Mamadou Diallo / Immo Dakar"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5">
              Téléphone WhatsApp *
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
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                className="w-full px-3.5 py-3.5 bg-transparent outline-none text-quasi-noir font-bold text-sm tracking-wide placeholder:font-normal placeholder:text-ardoise-gris/50"
                placeholder="77 123 45 67"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5">
              Mot de passe *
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

          {!afficherEmail ? (
            <button
              type="button"
              onClick={() => setAfficherEmail(true)}
              className="inline-flex items-center gap-1 text-xs font-bold text-ardoise-gris hover:text-indigo-principal transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Ajouter une adresse email (optionnel)
            </button>
          ) : (
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5">
                Email (optionnel)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${INPUT_CLASS} pl-10`}
                  placeholder="mamadou@exemple.com"
                />
              </div>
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
            className="btn-shimmer w-full rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white font-black py-3.5 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-principal/20 mt-1 flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            {enCours ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Créer mon compte</span>
                <ArrowRight className="w-4 h-4 text-safran-accent" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-ardoise-gris font-semibold">
          Déjà inscrit ?{' '}
          <Link href="/login" className="text-indigo-principal font-black hover:underline">
            Se connecter
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
