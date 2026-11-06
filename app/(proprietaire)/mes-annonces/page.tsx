import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import CarteBienAdmin from '@/components/CarteBienAdmin'
import { PlusCircle, Home, CheckCircle2, Eye, Star, ArrowLeft, Crown, MessageCircle } from 'lucide-react'
import { getBiensProprietaire } from '@/lib/services/bien.service'
import { getNbBiensSponsorises } from '@/lib/services/sponsoring.service'
import { canAddBien, getPlanDetails } from '@/lib/config/pricing'

const ADMIN_WHATSAPP = '221770362616'

export default async function MesAnnoncesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const [{ data: profile }, biens, nbBiensSponsorises] = await Promise.all([
    supabase.from('profiles').select('nom, telephone, role, plan_nom').eq('id', user.id).single(),
    getBiensProprietaire(user.id),
    getNbBiensSponsorises(user.id),
  ])

  const biensAffiches = biens || []
  const totalBiens = biensAffiches.length
  const biensPublies = biensAffiches.filter((b) => b.publie && b.statut === 'disponible').length
  const biensOccupes = biensAffiches.filter((b) => b.statut === 'loue' || b.statut === 'vendu').length

  const planActuel = getPlanDetails(profile?.plan_nom)
  const isAdmin = profile?.role === 'admin'
  const peutAjouter = isAdmin || canAddBien(profile?.plan_nom, totalBiens)
  const maxBiens = planActuel.maxBiens
  const progressPercent = maxBiens > 0 ? Math.min(100, Math.round((totalBiens / maxBiens) * 100)) : 30

  const waUpgradeMessage = `Bonjour Admin TrouveTonAppart 👋\n\nMon compte (${profile?.nom || ''}${profile?.telephone ? ` - ${profile.telephone}` : ''}) utilise actuellement ${totalBiens}/${maxBiens} biens.\nJe souhaite passer à l'abonnement mensuel *Propriétaire (10 biens - 15 000 FCFA/mois)* par Wave ou Orange Money.`

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <div>
        <Link
          href="/dashboard"
          className="text-ardoise-gris hover:text-quasi-noir flex items-center gap-2 text-sm font-bold w-fit transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à l&apos;accueil propriétaire
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-ardoise-gris/15 shadow-sm">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-black text-quasi-noir">
              Mes Maisons & Annonces
            </h1>
            <p className="text-ardoise-gris mt-1 text-base">
              Ajoutez vos maisons, chambres, appartements ou terrains et modifiez leurs photos ou prix à tout moment.
            </p>
          </div>

          <Link
            href="/mes-annonces/nouveau"
            className={`inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm sm:text-base font-bold shadow-md transition-all shrink-0 ${
              peutAjouter
                ? 'bg-indigo-principal hover:bg-indigo-600 text-white'
                : 'bg-amber-500 hover:bg-amber-600 text-white'
            }`}
          >
            {peutAjouter ? (
              <>
                <PlusCircle className="w-5 h-5" />
                Ajouter une maison / annonce
              </>
            ) : (
              <>
                <Crown className="w-5 h-5" />
                Débloquer plus de 3 biens
              </>
            )}
          </Link>
        </div>
      </div>

      {/* JAUGE DU FORFAIT (3 BIENS GRATUITS PAR DÉFAUT) */}
      <div
        className={`rounded-3xl p-5 sm:p-6 border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          !peutAjouter
            ? 'bg-amber-50 border-amber-300'
            : 'bg-indigo-50/60 border-indigo-200'
        }`}
      >
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase bg-white text-indigo-principal border border-indigo-200 shadow-2xs">
              <Crown className="w-3.5 h-3.5 text-safran-accent" />
              Forfait actuel : {planActuel.displayName}
            </span>
            {maxBiens !== -1 && (
              <span className={`text-xs font-black ${!peutAjouter ? 'text-amber-900' : 'text-quasi-noir'}`}>
                • {totalBiens} sur {maxBiens} biens utilisés
              </span>
            )}
          </div>

          {maxBiens !== -1 && (
            <div className="w-full max-w-md bg-white rounded-full h-2.5 overflow-hidden border border-ardoise-gris/15">
              <div
                className={`h-full rounded-full transition-all ${
                  !peutAjouter ? 'bg-amber-500' : 'bg-indigo-principal'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}

          <p className="text-xs sm:text-sm text-quasi-noir/80">
            {planActuel.name === 'gratuit' ? (
              peutAjouter ? (
                <>
                  🎁 Vos <strong>3 premiers biens sont 100% gratuits</strong> (il vous reste{' '}
                  <strong>{maxBiens - totalBiens} place(s) gratuite(s)</strong>). Au-delà de 3 biens, l&apos;abonnement est à 15 000 FCFA/mois.
                </>
              ) : (
                <>
                  ⚠️ Vous avez utilisé vos <strong>3 biens gratuits</strong>. Pour ajouter un 4ème bien (jusqu&apos;à 10 biens), passez au forfait mensuel (15 000 FCFA/mois).
                </>
              )
            ) : (
              <>
                ✅ Votre abonnement <strong>{planActuel.displayName}</strong> est actif.
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {planActuel.name === 'gratuit' && (
            <a
              href={`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(waUpgradeMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-black shadow-sm transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              Passer à 10 biens (WhatsApp)
            </a>
          )}
          <Link
            href="/tarifs"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-quasi-noir border border-ardoise-gris/20 text-xs sm:text-sm font-bold transition-all"
          >
            Voir les tarifs
          </Link>
        </div>
      </div>

      {/* RÉSUMÉ SIMPLE EN 4 PETITES CARTES */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-ardoise-gris/15 shadow-sm">
          <div className="flex items-center gap-2 text-ardoise-gris text-xs font-bold uppercase mb-1">
            <Home className="w-4 h-4 text-indigo-principal" /> Total de mes biens
          </div>
          <p className="font-display text-3xl font-black text-quasi-noir">
            {totalBiens}
            {maxBiens !== -1 && <span className="text-base font-bold text-ardoise-gris"> / {maxBiens}</span>}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-ardoise-gris/15 shadow-sm">
          <div className="flex items-center gap-2 text-ardoise-gris text-xs font-bold uppercase mb-1">
            <Eye className="w-4 h-4 text-emeraude" /> Disponibles en ligne
          </div>
          <p className="font-display text-3xl font-black text-emeraude">{biensPublies}</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-ardoise-gris/15 shadow-sm">
          <div className="flex items-center gap-2 text-ardoise-gris text-xs font-bold uppercase mb-1">
            <CheckCircle2 className="w-4 h-4 text-indigo-principal" /> Déjà loués / vendus
          </div>
          <p className="font-display text-3xl font-black text-quasi-noir">{biensOccupes}</p>
        </div>

        <Link
          href="/mes-annonces/sponsorisations"
          className="bg-linear-to-br from-safran-accent to-[#F58223] rounded-2xl p-5 text-white shadow-sm hover:brightness-105 transition-all"
        >
          <div className="flex items-center gap-2 text-white/90 text-xs font-bold uppercase mb-1">
            <Star className="w-4 h-4" /> Mis en avant (Boostés)
          </div>
          <p className="font-display text-3xl font-black text-white">{nbBiensSponsorises}</p>
        </Link>
      </div>

      {/* LISTE DES BIENS */}
      <div>
        {biensAffiches.length === 0 ? (
          <div className="text-center py-20 px-4 bg-white rounded-3xl border-2 border-dashed border-ardoise-gris/25 flex flex-col items-center">
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-5">
              <Home className="w-10 h-10 text-indigo-principal" />
            </div>
            <h3 className="font-display text-2xl font-black text-quasi-noir mb-2">
              Vous n&apos;avez pas encore ajouté de maison
            </h3>
            <p className="text-ardoise-gris mb-8 max-w-md text-base">
              Vos <strong>3 premières annonces sont 100% gratuites</strong> ! Appuyez sur le bouton ci-dessous pour mettre les photos, le quartier et le prix en FCFA.
            </p>
            <Link
              href="/mes-annonces/nouveau"
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-principal text-white px-8 py-4 font-bold shadow-lg hover:bg-indigo-600 transition-all"
            >
              <PlusCircle className="w-5 h-5" />
              Publier ma première annonce gratuite
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {biensAffiches.map((bien) => (
              <CarteBienAdmin key={bien.id} bien={bien} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
