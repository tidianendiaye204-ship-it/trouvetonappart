'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Phone, User, Mail, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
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
      setErreur('Veuillez entrer un numéro de téléphone sénégalais valide à 9 chiffres (ex: 77 123 45 67).')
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
        'Configuration requise : Remplacez "https://votre-projet.supabase.co" et "votre_cle_anon_publique" par vos vraies clés Supabase dans le fichier .env.local, puis redémarrez npm run dev.'
      )
      setEnCours(false)
      return
    }

    // Si le propriétaire n'a pas d'email, on utilise son numéro normalisé comme identifiant interne Supabase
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
          : 'Un compte existe déjà avec ce numéro de téléphone. Cliquez sur « Connectez-vous » en bas.'
      } else if (errorMessage.includes('Password should be at least')) {
        errorMessage = 'Le mot de passe doit contenir au moins 6 caractères ou chiffres.'
      } else {
        errorMessage = "Une erreur est survenue lors de l'inscription. Vérifiez vos informations et réessayez."
      }

      setErreur(errorMessage)
      setEnCours(false)
      return
    }

    // Enregistrer immédiatement le numéro de téléphone dans la table profiles si la session est active
    if (data.user) {
      await supabase
        .from('profiles')
        .update({
          nom: nom.trim(),
          telephone: normalizedPhone.international,
        })
        .eq('id', data.user.id)
    }

    // Si la session est déjà ouverte (cas standard sans confirmation email bloquante), on amène directement au tableau de bord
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
      <div className="min-h-[80vh] flex items-center justify-center p-4 pt-24">
        <div className="w-full max-w-md bg-white p-8 sm:p-10 border border-emeraude/20 rounded-3xl shadow-xl text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emeraude/5 rounded-bl-full -z-10" />
          <div className="w-16 h-16 bg-emeraude/10 text-emeraude rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="font-display text-2xl font-black mb-4 text-quasi-noir tracking-tight">
            Compte créé avec succès !
          </h1>
          <p className="mb-8 text-ardoise-gris font-medium text-sm leading-relaxed">
            Votre compte propriétaire est prêt. Vous pouvez maintenant vous connecter avec votre numéro <strong>{normalizeSenegalPhone(telephone).display}</strong> et votre mot de passe.
          </p>
          <Link
            href="/login"
            className="inline-block w-full rounded-full bg-indigo-principal text-white font-bold py-3.5 hover:brightness-110 transition-all shadow-md active:scale-95"
          >
            Me connecter maintenant
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 pt-24 pb-12">
      <div className="w-full max-w-md bg-white p-6 sm:p-10 border border-ardoise-gris/10 rounded-3xl shadow-xl relative overflow-hidden">
        {/* Éléments décoratifs */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-safran-accent/5 rounded-bl-full -z-10" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-principal/5 rounded-tr-full -z-10" />

        <h1 className="font-display text-2xl sm:text-3xl font-black mb-2 text-center text-quasi-noir tracking-tight">
          Créer mon compte Propriétaire
        </h1>
        <p className="text-center text-sm text-ardoise-gris font-medium mb-6">
          Inscrivez-vous en 1 minute avec votre numéro de téléphone. Pas besoin d'avoir un email.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          {/* 1. Nom complet */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-bold text-quasi-noir mb-2">
              <User className="w-4 h-4 text-indigo-principal" />
              1. Votre nom complet *
            </label>
            <input
              type="text"
              required
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="w-full px-4 py-3.5 bg-sable-fond border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal focus:border-indigo-principal outline-none transition-all text-quasi-noir"
              placeholder="Ex: Mamadou Diallo"
            />
          </div>

          {/* 2. Numéro de téléphone */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-bold text-quasi-noir mb-2">
              <Phone className="w-4 h-4 text-indigo-principal" />
              2. Votre numéro de téléphone (WhatsApp) *
            </label>
            <div className="flex items-center bg-sable-fond border border-ardoise-gris/30 rounded-xl focus-within:ring-2 focus-within:ring-indigo-principal focus-within:border-indigo-principal overflow-hidden transition-all">
              <span className="px-3.5 py-3.5 bg-ardoise-gris/10 text-quasi-noir font-bold text-sm border-r border-ardoise-gris/20 select-none flex items-center gap-1.5 shrink-0">
                <span>🇸🇳</span> +221
              </span>
              <input
                type="tel"
                required
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                className="w-full px-4 py-3.5 bg-transparent outline-none text-quasi-noir font-semibold text-base tracking-wide placeholder:font-normal"
                placeholder="77 123 45 67"
              />
            </div>
            <p className="text-xs text-ardoise-gris mt-1.5">
              Ce numéro vous servira pour vous connecter et recevoir les appels des clients.
            </p>
          </div>

          {/* 3. Mot de passe */}
          <div>
            <label className="block text-sm font-bold text-quasi-noir mb-2">
              3. Choisissez un mot de passe facile à retenir *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-4 pr-24 py-3.5 bg-sable-fond border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal focus:border-indigo-principal outline-none transition-all text-quasi-noir"
                placeholder="Au moins 6 lettres ou chiffres"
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
            <p className="text-xs text-ardoise-gris mt-1.5">
              Cliquez sur « Voir » pour vérifier votre mot de passe avant de valider.
            </p>
          </div>

          {/* 4. Email optionnel */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-bold text-quasi-noir mb-2">
              <Mail className="w-4 h-4 text-ardoise-gris" />
              4. Adresse email <span className="text-xs font-normal text-ardoise-gris">(Facultatif)</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-sable-fond border border-ardoise-gris/20 rounded-xl focus:ring-2 focus:ring-indigo-principal focus:border-indigo-principal outline-none transition-all text-quasi-noir text-sm"
              placeholder="Laissez vide si vous n'avez pas d'email"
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
            className="w-full rounded-full bg-indigo-principal text-white font-bold py-4 hover:brightness-110 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-md active:scale-[0.98] mt-4 text-base"
          >
            {enCours ? 'Création du compte...' : 'Créer mon compte propriétaire'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-ardoise-gris/10 text-center text-sm text-ardoise-gris">
          Vous avez déjà un compte ?{' '}
          <Link href="/login" className="text-indigo-principal font-bold hover:underline transition-colors">
            Connectez-vous ici
          </Link>
        </div>
      </div>
    </div>
  )
}
