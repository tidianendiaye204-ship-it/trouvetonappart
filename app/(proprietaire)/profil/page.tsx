'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { User, Phone, Mail, Save, ArrowLeft, LogOut, CheckCircle, Lock, Eye, EyeOff, Crown, MessageCircle, Gift } from 'lucide-react'
import Link from 'next/link'
import { PHONE_EMAIL_DOMAIN } from '@/lib/utils/phone'
import { APP_FREE_MODE, getPlanDetails } from '@/lib/config/pricing'

const ADMIN_WHATSAPP = '221770362616'

export default function ProfilPage() {
  const router = useRouter()
  const supabase = createClient()

  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [email, setEmail] = useState('')
  const [planNom, setPlanNom] = useState<string>('gratuit')
  const [nbBiens, setNbBiens] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const [succes, setSucces] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  // Changement de mot de passe
  const [newPassword, setNewPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      setEmail(user.email || '')

      const [{ data: profile }, { count }] = await Promise.all([
        supabase
          .from('profiles')
          .select('nom, telephone, plan_nom')
          .eq('id', user.id)
          .single(),
        supabase
          .from('biens')
          .select('*', { count: 'exact', head: true })
          .eq('proprietaire_id', user.id),
      ])

      if (profile) {
        setNom(profile.nom || '')
        setTelephone(profile.telephone || (user.user_metadata?.telephone as string) || '')
        setPlanNom(profile.plan_nom || 'gratuit')
      }
      setNbBiens(count || 0)

      setLoading(false)
    }

    loadProfile()
  }, [])

  const isPhoneOnlyAccount = email.endsWith(`@${PHONE_EMAIL_DOMAIN}`)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setErreur(null)
    setSucces(false)

    if (!nom.trim()) {
      setErreur('Le nom est obligatoire.')
      setSaving(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setErreur('Session expirée. Veuillez vous reconnecter.')
      setSaving(false)
      return
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        nom: nom.trim(),
        telephone: telephone.trim() || null,
      })
      .eq('id', user.id)

    if (error) {
      setErreur('Erreur lors de la sauvegarde. Veuillez réessayer.')
      console.error('Erreur update profil:', error)
    } else {
      setSucces(true)
      setTimeout(() => setSucces(false), 3000)
    }

    setSaving(false)
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault()
    setPasswordMsg(null)

    if (newPassword.length < 6) {
      setPasswordMsg({
        type: 'err',
        text: 'Le nouveau mot de passe doit contenir au moins 6 caractères ou chiffres.',
      })
      return
    }

    setSavingPassword(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setSavingPassword(false)

    if (error) {
      setPasswordMsg({
        type: 'err',
        text: 'Impossible de modifier le mot de passe. Veuillez vous reconnecter et réessayer.',
      })
    } else {
      setNewPassword('')
      setPasswordMsg({
        type: 'ok',
        text: 'Votre nouveau mot de passe a bien été enregistré !',
      })
    }
  }

  async function handleLogout() {
    setLoggingOut(true)
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 w-48 bg-ardoise-gris/10 rounded-xl" />
          <div className="bg-white rounded-3xl p-8 space-y-6">
            <div className="h-12 bg-ardoise-gris/10 rounded-xl" />
            <div className="h-12 bg-ardoise-gris/10 rounded-xl" />
            <div className="h-12 bg-ardoise-gris/10 rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <Link href="/dashboard" className="inline-flex items-center text-sm font-bold text-ardoise-gris hover:text-indigo-principal transition-colors mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" /> Retour à l'accueil propriétaire
        </Link>
        <h1 className="font-display text-3xl sm:text-4xl font-black text-quasi-noir tracking-tight">Mon Profil & Mon Numéro</h1>
        <p className="text-ardoise-gris mt-2 text-base font-medium">Mettez à jour votre nom, votre numéro WhatsApp et votre mot de passe.</p>
      </div>

      {/* Formulaire Profil */}
      <form onSubmit={handleSave} className="bg-white rounded-3xl shadow-xl border border-ardoise-gris/10 p-6 sm:p-8 space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-principal/5 rounded-bl-full -z-10" />

        {/* Avatar / Initiales */}
        <div className="flex items-center gap-4 pb-6 border-b border-ardoise-gris/10">
          <div className="w-16 h-16 bg-indigo-principal/10 text-indigo-principal rounded-2xl flex items-center justify-center text-2xl font-black">
            {nom ? nom.charAt(0).toUpperCase() : <User className="w-8 h-8" />}
          </div>
          <div>
            <h2 className="font-display font-bold text-quasi-noir text-xl">{nom || 'Votre nom'}</h2>
            <p className="text-sm text-ardoise-gris">
              {isPhoneOnlyAccount ? `Compte par numéro (${telephone || 'Sénégal'})` : email}
            </p>
          </div>
        </div>

        {/* Nom */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-quasi-noir mb-2">
            <User className="w-4 h-4 text-indigo-principal" />
            Nom complet
          </label>
          <input
            type="text"
            required
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            className="w-full px-4 py-3 bg-sable-fond border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal focus:border-indigo-principal outline-none transition-all text-quasi-noir"
            placeholder="Ex: Mamadou Diallo"
          />
        </div>

        {/* Téléphone */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-quasi-noir mb-2">
            <Phone className="w-4 h-4 text-indigo-principal" />
            Numéro de téléphone & WhatsApp
          </label>
          <input
            type="tel"
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
            className="w-full px-4 py-3 bg-sable-fond border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal focus:border-indigo-principal outline-none transition-all text-quasi-noir"
            placeholder="Ex: 77 123 45 67"
          />
          <p className="text-xs text-ardoise-gris mt-1">Important : Vos locataires et clients utiliseront ce numéro pour vous joindre sur WhatsApp.</p>
        </div>

        {/* Email (lecture seule si compte par email) */}
        {!isPhoneOnlyAccount && (
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-quasi-noir mb-2">
              <Mail className="w-4 h-4 text-indigo-principal" />
              Adresse email
            </label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full px-4 py-3 bg-ardoise-gris/5 border border-ardoise-gris/20 rounded-xl text-ardoise-gris cursor-not-allowed"
            />
          </div>
        )}

        {/* Messages */}
        {erreur && (
          <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-medium">
            {erreur}
          </div>
        )}

        {succes && (
          <div className="p-3 bg-emeraude/10 border border-emeraude/20 rounded-xl text-emeraude text-sm font-medium flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Profil mis à jour avec succès !
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 rounded-full bg-indigo-principal text-white font-bold py-3.5 hover:brightness-110 disabled:opacity-70 disabled:cursor-not-allowed transition-all shadow-md active:scale-[0.98]"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Enregistrement...' : 'Enregistrer mes informations'}
          </button>
        </div>
      </form>

      {/* Section Changer mon mot de passe */}
      <form onSubmit={handlePasswordChange} className="mt-6 bg-white rounded-3xl shadow-sm border border-ardoise-gris/10 p-6 sm:p-8 space-y-4">
        <h3 className="font-display font-bold text-quasi-noir text-lg flex items-center gap-2">
          <Lock className="w-5 h-5 text-indigo-principal" />
          Changer mon mot de passe
        </h3>
        <p className="text-sm text-ardoise-gris">
          Si vous souhaitez choisir un nouveau mot de passe plus simple à retenir, entrez-le ci-dessous :
        </p>
        <div className="relative">
          <input
            type={showNewPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={6}
            required
            className="w-full pl-4 pr-24 py-3 bg-sable-fond border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal outline-none text-quasi-noir"
            placeholder="Nouveau mot de passe (min. 6 caractères)"
          />
          <button
            type="button"
            onClick={() => setShowNewPassword(!showNewPassword)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 text-xs font-bold text-ardoise-gris hover:text-quasi-noir bg-white rounded-lg border border-ardoise-gris/15 flex items-center gap-1"
          >
            {showNewPassword ? <><EyeOff className="w-3.5 h-3.5" /> Cacher</> : <><Eye className="w-3.5 h-3.5" /> Voir</>}
          </button>
        </div>
        {passwordMsg && (
          <div className={`p-3 rounded-xl text-sm font-medium ${passwordMsg.type === 'ok' ? 'bg-emeraude/10 text-emeraude border border-emeraude/20' : 'bg-red-50 text-red-600 border border-red-100'}`}>
            {passwordMsg.text}
          </div>
        )}
        <button
          type="submit"
          disabled={savingPassword}
          className="inline-flex items-center gap-2 rounded-full bg-quasi-noir text-white hover:bg-quasi-noir/85 px-6 py-2.5 text-sm font-bold transition-colors disabled:opacity-70"
        >
          <Lock className="w-4 h-4" />
          {savingPassword ? 'Modification...' : 'Mettre à jour mon mot de passe'}
        </button>
      </form>

      {/* Section Mon Forfait & Abonnement */}
      {APP_FREE_MODE ? (
        <div className="mt-6 bg-linear-to-r from-emerald-50 to-teal-50/70 rounded-3xl shadow-sm border border-emeraude/25 p-6 sm:p-8 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emeraude text-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm">
                <Gift className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-black uppercase text-emerald-700">Accès Actuel</span>
                <h3 className="font-display font-black text-quasi-noir text-xl">
                  100 % Gratuit • Tous les outils inclus
                </h3>
              </div>
            </div>
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-black bg-white text-emerald-800 border border-emerald-200 w-fit">
              {nbBiens} bien{nbBiens > 1 ? 's' : ''} • Illimité
            </span>
          </div>
          <p className="text-sm text-emerald-900/80 leading-relaxed">
            Actuellement, vous bénéficiez gratuitement de toutes les fonctionnalités : annonces illimitées, gestion des locataires, suivi des loyers, rappels WhatsApp et reçus officiels avec cachet.
          </p>
          <div className="pt-1">
            <Link
              href="/tarifs"
              className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 px-5 py-2.5 text-sm font-bold transition-colors"
            >
              Découvrir nos futurs forfaits
            </Link>
          </div>
        </div>
      ) : (
        (() => {
          const planInfo = getPlanDetails(planNom)
          const waUpgrade = `Bonjour Admin TrouveTonAppart 👋\n\nMon compte (${nom}${telephone ? ` - ${telephone}` : ''}) utilise actuellement ${nbBiens} bien(s) sur mon forfait *${planInfo.displayName}*.\nJe souhaite passer à un abonnement mensuel supérieur par Wave ou Orange Money.`
          return (
            <div className="mt-6 bg-indigo-50/50 rounded-3xl shadow-sm border border-indigo-200 p-6 sm:p-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white text-indigo-principal rounded-2xl flex items-center justify-center shrink-0 border border-indigo-100 shadow-2xs">
                    <Crown className="w-6 h-6 text-safran-accent" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase text-indigo-principal">Mon Forfait Actuel</span>
                    <h3 className="font-display font-black text-quasi-noir text-xl">
                      {planInfo.displayName}
                    </h3>
                  </div>
                </div>
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-black bg-white text-quasi-noir border border-indigo-200 w-fit">
                  {planInfo.maxBiens === -1 ? `${nbBiens} bien(s) • Illimité` : `${nbBiens} / ${planInfo.maxBiens} biens utilisés`}
                </span>
              </div>
              <p className="text-sm text-quasi-noir/80">
                {planInfo.name === 'gratuit'
                  ? 'Vos 3 premiers biens sont 100% gratuits. Pour publier plus de 3 biens (jusqu\'à 10 ou 50 biens), activez un forfait mensuel par Wave ou Orange Money.'
                  : `Votre abonnement ${planInfo.displayName} est actif (${planInfo.priceMonthly.toLocaleString('fr-SN')} FCFA / mois).`}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(waUpgrade)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white px-5 py-2.5 text-sm font-bold shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Changer de forfait sur WhatsApp
                </a>
                <Link
                  href="/tarifs"
                  className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-slate-50 text-quasi-noir border border-ardoise-gris/20 px-5 py-2.5 text-sm font-bold transition-colors"
                >
                  Voir tous les forfaits
                </Link>
              </div>
            </div>
          )
        })()
      )}

      {/* Section Vérification (Machine de Confiance) */}
      <div className="mt-6 bg-white rounded-3xl shadow-sm border border-ardoise-gris/10 p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center shrink-0">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display font-bold text-quasi-noir text-lg mb-1">Devenir &ldquo;Profil Vérifié&rdquo;</h3>
            <p className="text-sm text-ardoise-gris mb-4">
              La confiance est primordiale au Sénégal. Envoyez votre pièce d&apos;identité (CNI) ou votre NINEA (pour les agences) à l&apos;administrateur sur WhatsApp pour obtenir le badge <strong>Vérifié</strong>. Cela multiplie vos chances de louer rapidement par 3.
            </p>
            <a
              href={`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(`Bonjour Admin TrouveTonAppart 👋\n\nJe souhaite faire vérifier mon profil propriétaire (${nom}${telephone ? ` - ${telephone}` : ''}) avec ma pièce d'identité (CNI / NINEA).`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-wrap items-center gap-2 rounded-full bg-quasi-noir text-white hover:bg-quasi-noir/80 px-5 py-2.5 text-sm font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              Envoyer ma pièce (CNI / NINEA) sur WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Section Déconnexion */}
      <div className="mt-6 bg-white rounded-3xl shadow-sm border border-ardoise-gris/10 p-6 sm:p-8">
        <h3 className="font-display font-bold text-quasi-noir text-lg mb-2">Session</h3>
        <p className="text-sm text-ardoise-gris mb-4">
          Vous êtes connecté avec <strong>{isPhoneOnlyAccount ? telephone || 'votre numéro de téléphone' : email}</strong>
        </p>
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex items-center gap-2 rounded-full bg-red-50 text-red-600 hover:bg-red-100 px-6 py-2.5 text-sm font-bold transition-colors disabled:opacity-70"
        >
          <LogOut className="w-4 h-4" />
          {loggingOut ? 'Déconnexion...' : 'Se déconnecter'}
        </button>
      </div>
    </div>
  )
}
