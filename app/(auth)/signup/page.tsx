'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Phone, User, Mail, Eye, EyeOff, CheckCircle2, Gift, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { normalizeSenegalPhone } from '@/lib/utils/phone'

export default function SignupPage() {
  const router = useRouter()
  const supabase = createClient()
  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [email, setEmail] = useState('')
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
      setErreur('Veuillez entrer votre nom complet.')
      setEnCours(false)
      return
    }

    const normalizedPhone = normalizeSenegalPhone(telephone)
    if (!normalizedPhone.isValid) {
      setErreur('Veuillez entrer un numéro sénégalais valide à 9 chiffres (ex: 77 123 45 67).')
      setEnCours(false)
      return
    }

    if (password.length < 6) {
      setErreur('Le mot de passe doit contenir au moins 6 caractères ou chiffres (ex: 123456).')
      setEnCours(false)
      return
    }

    if (!isSupabaseConfigured()) {
      setErreur(
        'Configuration requise : Renseignez vos clés Supabase dans .env.local puis redémarrez npm run dev.'
      )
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
      let errorMessage = error.message
      if (errorMessage.includes('User already registered')) {
        errorMessage = email.trim()
          ? 'Un compte existe déjà avec ce numéro ou cette adresse email. Connectez-vous directement.'
          : 'Un compte existe déjà avec ce numéro de téléphone. Cliquez sur « Connectez-vous ici » en bas.'
      } else if (errorMessage.includes('Password should be at least')) {
        errorMessage = 'Le mot de passe doit contenir au moins 6 caractères ou chiffres.'
      } else {
        errorMessage = "Une erreur est survenue lors de l'inscription. Vérifiez vos informations et réessayez."
      }

      setErreur(errorMessage)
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
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md bg-white p-8 sm:p-10 border border-emeraude/25 rounded-[32px] shadow-2xl text-center"
        >
          <div className="w-16 h-16 bg-emeraude/15 text-emeraude rounded-2xl flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="font-display text-2xl font-black mb-3 text-quasi-noir tracking-tight">
            Compte créé avec succès !
          </h1>
          <p className="mb-8 text-ardoise-gris font-medium text-sm leading-relaxed">
            Votre espace propriétaire gratuit est prêt. Connectez-vous avec votre numéro{' '}
            <strong>{normalizeSenegalPhone(telephone).display}</strong> et votre mot de passe.
          </p>
          <Link
            href="/login"
            className="btn-shimmer inline-flex items-center justify-center gap-2 w-full rounded-2xl bg-indigo-principal text-white font-black py-4 shadow-lg"
          >
            Me connecter maintenant <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pt-28 pb-16 relative overflow-hidden bg-architectural-grid">
      <div className="absolute -top-20 left-1/4 w-96 h-96 bg-emeraude/12 rounded-full blur-[110px] pointer-events-none animate-aurora" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-principal/12 rounded-full blur-[110px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md bg-white/95 backdrop-blur-xl p-6 sm:p-10 border border-slate-200/80 rounded-[32px] shadow-2xl shadow-indigo-principal/10 relative z-10"
      >
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emeraude/15 text-emerald-800 text-xs font-black uppercase tracking-wider mb-3">
            <Gift className="w-3.5 h-3.5 text-emeraude" /> 100 % Gratuit • Annonces Illimitées
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir tracking-tight">
            Créer mon espace Propriétaire
          </h1>
          <p className="text-sm text-ardoise-gris mt-1.5">
            Inscription en 30 secondes avec votre numéro. Pas besoin d&apos;email ni de carte bancaire.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Nom complet */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-bold text-quasi-noir mb-1.5">
              <User className="w-4 h-4 text-indigo-principal" />
              1. Votre nom ou nom d&apos;agence *
            </label>
            <input
              type="text"
              required
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="w-full px-4 py-3.5 bg-sable-fond border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white outline-none transition-all text-quasi-noir font-medium"
              placeholder="Ex: Mamadou Diallo ou Immo Dakar"
            />
          </div>

          {/* 2. Numéro de téléphone */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-bold text-quasi-noir mb-1.5">
              <Phone className="w-4 h-4 text-indigo-principal" />
              2. Votre numéro WhatsApp / Téléphone *
            </label>
            <div className="flex items-center bg-sable-fond border border-slate-200 rounded-2xl focus-within:ring-2 focus-within:ring-indigo-principal focus-within:bg-white overflow-hidden transition-all">
              <span className="px-3.5 py-3.5 bg-slate-100 text-quasi-noir font-black text-sm border-r border-slate-200 select-none flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-indigo-principal/10 text-indigo-principal">SN</span> +221
              </span>
              <input
                type="tel"
                required
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                className="w-full px-4 py-3.5 bg-transparent outline-none text-quasi-noir font-bold text-base tracking-wide placeholder:font-normal"
                placeholder="77 123 45 67"
              />
            </div>
          </div>

          {/* 3. Mot de passe */}
          <div>
            <label className="block text-sm font-bold text-quasi-noir mb-1.5">
              3. Choisissez un mot de passe *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-4 pr-24 py-3.5 bg-sable-fond border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white outline-none transition-all text-quasi-noir"
                placeholder="Au moins 6 lettres ou chiffres"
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

          {/* 4. Email optionnel */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-bold text-quasi-noir mb-1.5">
              <Mail className="w-4 h-4 text-ardoise-gris" />
              4. Email <span className="text-xs font-normal text-ardoise-gris">(Facultatif)</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-sable-fond border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white outline-none transition-all text-quasi-noir text-sm"
              placeholder="Laissez vide si vous n'avez pas d'email"
            />
          </div>

          {erreur && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm font-medium"
            >
              {erreur}
            </motion.div>
          )}

          <motion.button
            type="submit"
            disabled={enCours}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className="btn-shimmer w-full rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white font-black py-4 disabled:opacity-70 disabled:cursor-not-allowed transition-colors shadow-lg shadow-indigo-principal/25 mt-2 flex items-center justify-center gap-2 text-base cursor-pointer"
          >
            <span>{enCours ? 'Création en cours...' : 'Créer mon compte gratuit'}</span>
            {!enCours && <ArrowRight className="w-4 h-4 text-safran-accent" />}
          </motion.button>
        </form>

        <div className="mt-7 pt-5 border-t border-slate-100 text-center text-sm text-ardoise-gris">
          Vous avez déjà un compte ?{' '}
          <Link href="/login" className="text-indigo-principal font-black hover:underline">
            Connectez-vous ici
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
