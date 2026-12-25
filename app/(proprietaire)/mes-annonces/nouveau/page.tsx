import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import FormulaireBien from '@/components/FormulaireBien'
import { APP_FREE_MODE, canAddBien, getPlanDetails } from '@/lib/config/pricing'
import { ArrowLeft, CheckCircle2, Crown, Gift, Lock, MessageCircle, Phone, Sparkles } from 'lucide-react'

const ADMIN_WHATSAPP = '221770362616'
const ADMIN_PHONE_DISPLAY = '+221 77 036 26 16'

export default async function NouveauBienPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const [{ data: profile }, { count }] = await Promise.all([
    supabase
      .from('profiles')
      .select('nom, telephone, role, plan_nom')
      .eq('id', user.id)
      .single(),
    supabase
      .from('biens')
      .select('*', { count: 'exact', head: true })
      .eq('proprietaire_id', user.id),
  ])

  const currentCount = count || 0
  const planActuel = getPlanDetails(profile?.plan_nom)
  const isAdmin = profile?.role === 'admin'
  const autorise = APP_FREE_MODE || isAdmin || canAddBien(profile?.plan_nom, currentCount)

  // Si un jour APP_FREE_MODE est désactivé et que la limite est atteinte
  if (!autorise) {
    const waMessageSolo = `Bonjour Admin TrouveTonAppart 👋\n\nJ'ai atteint ma limite de ${planActuel.maxBiens} biens sur mon compte (${profile?.nom || ''}${profile?.telephone ? ` - ${profile.telephone}` : ''}).\n\nJe souhaite passer au forfait *Propriétaire (10 biens)* à *15 000 FCFA / mois* par Wave ou Orange Money.`
    const waMessagePro = `Bonjour Admin TrouveTonAppart 👋\n\nJ'ai atteint ma limite de ${planActuel.maxBiens} biens sur mon compte (${profile?.nom || ''}${profile?.telephone ? ` - ${profile.telephone}` : ''}).\n\nJe souhaite passer au forfait *Agence Pro (50 biens)* à *35 000 FCFA / mois* par Wave ou Orange Money.`

    return (
      <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <Link
          href="/mes-annonces"
          className="text-ardoise-gris hover:text-quasi-noir inline-flex items-center gap-2 text-sm font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à mes maisons
        </Link>

        <div className="bg-white rounded-3xl p-6 sm:p-10 border-2 border-amber-300 shadow-lg space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-6 border-b border-slate-100">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Lock className="w-8 h-8" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase bg-amber-100 text-amber-900 mb-2">
                Limite atteinte : {currentCount} / {planActuel.maxBiens} biens utilisés
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
                Vous utilisez déjà vos {planActuel.maxBiens} biens {planActuel.name === 'gratuit' ? 'gratuits' : `du forfait ${planActuel.displayName}`} !
              </h1>
              <p className="text-ardoise-gris text-sm sm:text-base mt-1">
                Pour ajouter d&apos;autres biens et gérer tous vos logements sans limite, passez à un abonnement mensuel.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl p-6 border-2 border-indigo-principal bg-indigo-50/30 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h2 className="font-display text-xl font-black text-quasi-noir flex items-center gap-2">
                    <Crown className="w-5 h-5 text-indigo-principal" />
                    Forfait Propriétaire
                  </h2>
                  <span className="bg-indigo-principal text-white text-xs font-bold px-2.5 py-1 rounded-full">
                    Populaire
                  </span>
                </div>
                <p className="text-xs text-ardoise-gris mb-4">
                  Idéal si vous avez entre 4 et 10 maisons, appartements ou chambres à louer.
                </p>
                <div className="flex items-baseline gap-1 mb-5">
                  <span className="font-display text-3xl font-black text-indigo-principal">15 000 FCFA</span>
                  <span className="text-xs font-bold text-ardoise-gris">/ mois</span>
                </div>
                <ul className="space-y-2.5 text-sm text-quasi-noir">
                  <li className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emeraude shrink-0" />
                    Jusqu&apos;à 10 maisons, chambres ou terrains
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emeraude shrink-0" />
                    Suivi des loyers et reçus (quittances) illimités
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emeraude shrink-0" />
                    Rappels de loyer WhatsApp en 1 clic
                  </li>
                </ul>
              </div>

              <a
                href={`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(waMessageSolo)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-white font-black rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-sm text-center"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                Activer ce forfait sur WhatsApp
              </a>
            </div>

            <div className="rounded-3xl p-6 border border-slate-200 bg-white flex flex-col justify-between space-y-6">
              <div>
                <h2 className="font-display text-xl font-black text-quasi-noir flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-safran-accent" />
                  Forfait Agence & Grand Bailleur
                </h2>
                <p className="text-xs text-ardoise-gris mb-4">
                  Pour les grands propriétaires, immeubles complets et agences immobilières.
                </p>
                <div className="flex items-baseline gap-1 mb-5">
                  <span className="font-display text-3xl font-black text-quasi-noir">35 000 FCFA</span>
                  <span className="text-xs font-bold text-ardoise-gris">/ mois</span>
                </div>
                <ul className="space-y-2.5 text-sm text-quasi-noir">
                  <li className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emeraude shrink-0" />
                    Jusqu&apos;à 50 maisons ou appartements
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emeraude shrink-0" />
                    1 annonce mise en 1ère page chaque mois
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emeraude shrink-0" />
                    Rappels automatiques & assistance prioritaire
                  </li>
                </ul>
              </div>

              <a
                href={`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(waMessagePro)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 bg-quasi-noir hover:bg-slate-800 text-white font-black rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-sm text-center"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                Activer Agence Pro sur WhatsApp
              </a>
            </div>
          </div>

          <div className="bg-sable-fond rounded-2xl p-5 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-black text-quasi-noir">
                💡 Comment activer votre abonnement en 2 minutes ?
              </p>
              <p className="text-xs text-ardoise-gris leading-relaxed">
                Envoyez le montant par <strong>Wave</strong> ou <strong>Orange Money</strong> au <strong>{ADMIN_PHONE_DISPLAY}</strong>, puis cliquez sur le bouton WhatsApp. L&apos;administrateur active immédiatement votre compte !
              </p>
            </div>
            <a
              href={`tel:+${ADMIN_WHATSAPP}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-black text-quasi-noir hover:bg-slate-50 shrink-0"
            >
              <Phone className="w-4 h-4 text-indigo-principal" />
              Appeler {ADMIN_PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <Link
        href="/mes-annonces"
        className="text-ardoise-gris hover:text-indigo-principal inline-flex items-center gap-2 text-sm font-bold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour à mes maisons
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
            Publier une nouvelle annonce
          </h1>
          <p className="text-sm text-ardoise-gris mt-1">
            Remplissez les informations simples ci-dessous pour mettre votre bien en ligne.
          </p>
        </div>
        {APP_FREE_MODE ? (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black bg-emeraude/15 text-emeraude border border-emeraude/25 w-fit shrink-0">
            <Gift className="w-3.5 h-3.5" /> 100 % Gratuit • Illimité
          </span>
        ) : (
          planActuel.maxBiens !== -1 && (
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-principal border border-indigo-200 w-fit shrink-0">
              Forfait {planActuel.displayName} : bien {currentCount + 1} / {planActuel.maxBiens}
            </span>
          )
        )}
      </div>

      <div className="bg-white p-5 sm:p-8 rounded-3xl shadow-sm border border-slate-200/80">
        <FormulaireBien />
      </div>
    </div>
  )
}
