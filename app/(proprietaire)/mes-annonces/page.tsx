import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import CarteBienAdmin from '@/components/CarteBienAdmin'
import CarteVitrinePartage from '@/components/CarteVitrinePartage'
import { PlusCircle, Home, CheckCircle2, Eye, Star, ArrowLeft, Crown, MessageCircle, Gift } from 'lucide-react'
import { getBiensProprietaire } from '@/lib/services/bien.service'
import { getNbBiensSponsorises } from '@/lib/services/sponsoring.service'
import { APP_FREE_MODE, canAddBien, getPlanDetails } from '@/lib/config/pricing'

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
  const peutAjouter = APP_FREE_MODE || isAdmin || canAddBien(profile?.plan_nom, totalBiens)
  const maxBiens = planActuel.maxBiens
  const progressPercent = maxBiens > 0 ? Math.min(100, Math.round((totalBiens / maxBiens) * 100)) : 30

  const waUpgradeMessage = `Bonjour Admin TrouveTonAppart,\n\nMon compte (${profile?.nom || ''}${profile?.telephone ? ` - ${profile.telephone}` : ''}) utilise actuellement ${totalBiens}/${maxBiens} biens.\nJe souhaite passer à l'abonnement mensuel *Propriétaire (10 biens - 15 000 FCFA/mois)* par Wave ou Orange Money.`

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="text-ardoise-gris hover:text-indigo-principal inline-flex items-center gap-2 text-sm font-bold w-fit transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à l&apos;accueil propriétaire
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
              Mes Maisons & Annonces
            </h1>
            <p className="text-ardoise-gris mt-1 text-sm sm:text-base">
              Ajoutez vos maisons, chambres, appartements ou terrains et modifiez leurs photos ou prix à tout moment.
            </p>
          </div>

          <Link
            href="/mes-annonces/nouveau"
            className={`inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm sm:text-base font-black shadow-md transition-all shrink-0 active:scale-95 ${
              peutAjouter
                ? 'bg-indigo-principal hover:bg-indigo-800 text-white'
                : 'bg-amber-500 hover:bg-amber-600 text-white'
            }`}
          >
            {peutAjouter ? (
              <>
                <PlusCircle className="w-5 h-5 text-safran-accent" />
                Publier une maison
              </>
            ) : (
              <>
                <Crown className="w-5 h-5" />
                Débloquer plus de biens
              </>
            )}
          </Link>
        </div>
      </div>

      {/* BANNIÈRE MODE GRATUIT (ou jauge si mode payant activé) */}
      {APP_FREE_MODE ? (
        <div className="rounded-3xl p-5 sm:p-6 border border-emeraude/25 bg-linear-to-r from-emerald-50 to-teal-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emeraude text-white flex items-center justify-center shrink-0 shadow-sm">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-black text-quasi-noir">
                Publication illimitée &amp; 100 % gratuite actuellement
              </p>
              <p className="text-xs sm:text-sm text-emerald-900/80 mt-0.5">
                Profitez de tous les outils sans frais : autant de maisons que vous voulez, gestion locative et reçus officiels WhatsApp.
              </p>
            </div>
          </div>
          <Link
            href="/tarifs"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-black transition-all shrink-0"
          >
            Voir les avantages
          </Link>
        </div>
      ) : (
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
              <div className="w-full max-w-md bg-white rounded-full h-2.5 overflow-hidden border border-slate-200">
                <div
                  className={`h-full rounded-full transition-all ${
                    !peutAjouter ? 'bg-amber-500' : 'bg-indigo-principal'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}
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
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-quasi-noir border border-slate-200 text-xs sm:text-sm font-bold transition-all"
            >
              Voir les tarifs
            </Link>
          </div>
        </div>
      )}

      {/* RÉSUMÉ EN 4 CARTES */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2 text-ardoise-gris text-[11px] font-black uppercase mb-1.5">
            <Home className="w-4 h-4 text-indigo-principal" /> Mes biens
          </div>
          <p className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
            {totalBiens}
            {!APP_FREE_MODE && maxBiens !== -1 && (
              <span className="text-sm font-bold text-ardoise-gris"> / {maxBiens}</span>
            )}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2 text-ardoise-gris text-[11px] font-black uppercase mb-1.5">
            <Eye className="w-4 h-4 text-emeraude" /> En ligne
          </div>
          <p className="font-display text-2xl sm:text-3xl font-black text-emeraude">{biensPublies}</p>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2 text-ardoise-gris text-[11px] font-black uppercase mb-1.5">
            <CheckCircle2 className="w-4 h-4 text-indigo-principal" /> Loués / Vendus
          </div>
          <p className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">{biensOccupes}</p>
        </div>

        <Link
          href="/mes-annonces/sponsorisations"
          className="bg-linear-to-br from-safran-accent to-amber-500 rounded-2xl p-4 sm:p-5 text-quasi-noir shadow-sm hover:brightness-105 transition-all"
        >
          <div className="flex items-center gap-2 text-quasi-noir/80 text-[11px] font-black uppercase mb-1.5">
            <Star className="w-4 h-4" /> En 1ère page
          </div>
          <p className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">{nbBiensSponsorises}</p>
        </Link>
      </div>

      {/* OUTIL DE PARTAGE VITRINE PUBLIQUE & QR CODE */}
      <CarteVitrinePartage
        proprietaireId={user.id}
        nomProprietaire={profile?.nom}
        nbBiens={biensPublies}
      />

      {/* LISTE DES BIENS */}
      <div>
        {biensAffiches.length === 0 ? (
          <div className="text-center py-16 sm:py-20 px-4 bg-white rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center">
            <div className="w-18 h-18 bg-indigo-50 rounded-2xl flex items-center justify-center mb-5">
              <Home className="w-9 h-9 text-indigo-principal" />
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-black text-quasi-noir mb-2">
              Vous n&apos;avez pas encore ajouté de maison
            </h3>
            <p className="text-ardoise-gris mb-7 max-w-md text-sm sm:text-base">
              C&apos;est <strong>100 % gratuit</strong> ! Ajoutez les photos, le quartier et le prix en FCFA de votre maison, chambre, appartement ou terrain.
            </p>
            <Link
              href="/mes-annonces/nouveau"
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-principal text-white px-7 py-4 font-black shadow-lg hover:bg-indigo-800 transition-all text-sm sm:text-base"
            >
              <PlusCircle className="w-5 h-5 text-safran-accent" />
              Publier ma première annonce gratuite
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
            {biensAffiches.map((bien) => (
              <CarteBienAdmin key={bien.id} bien={bien} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
