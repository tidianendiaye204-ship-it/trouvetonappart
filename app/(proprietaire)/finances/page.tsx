import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  TrendingUp,
  Wallet,
  ArrowLeft,
  PlusCircle,
  MessageCircle,
  FileText,
} from 'lucide-react'
import { generateWhatsAppLink } from '@/lib/whatsapp'

export default async function FinancesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  await supabase.rpc('generer_paiements_automatiques', { p_proprietaire_id: user.id })

  const { data: paiements, error } = await supabase
    .from('paiements')
    .select(`
      *,
      baux!inner (
        id,
        locataires (prenom, nom, telephone, email),
        biens!inner (id, titre, proprietaire_id)
      )
    `)
    .eq('baux.biens.proprietaire_id', user.id)
    .order('annee', { ascending: false })
    .order('mois', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Erreur de récupération des finances:', error)
  }

  const paiementsList = paiements || []

  const moisActuel = new Date().getMonth() + 1
  const anneeActuelle = new Date().getFullYear()

  let totalEncaisseMois = 0
  let totalEnAttenteMois = 0
  let totalRetardsGlobal = 0

  paiementsList.forEach((p) => {
    if (p.statut === 'en_retard') {
      totalRetardsGlobal += Number(p.montant) || 0
    }
    if (p.mois === moisActuel && p.annee === anneeActuelle) {
      if (p.statut === 'paye') {
        totalEncaisseMois += Number(p.montant) || 0
      } else if (p.statut === 'en_attente' || p.statut === 'en_retard') {
        totalEnAttenteMois += Number(p.montant) || 0
      }
    }
  })

  const totalAttenduMois = totalEncaisseMois + totalEnAttenteMois
  const pctEncaisse =
    totalAttenduMois > 0 ? Math.min(100, Math.round((totalEncaisseMois / totalAttenduMois) * 100)) : 0

  const formatMois = (mois: number) => {
    const moisNoms = [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
    ]
    return moisNoms[mois - 1]
  }

  const formatMonnaie = (montant: number) => new Intl.NumberFormat('fr-SN').format(montant)

  const getStatutLabel = (statut: string) => {
    if (statut === 'paye') return 'Payé'
    if (statut === 'en_retard') return 'En retard'
    return 'En attente'
  }

  const getBadgeClasses = (statut: string) =>
    statut === 'paye'
      ? 'bg-emeraude/15 text-emeraude'
      : statut === 'en_retard'
      ? 'bg-red-100 text-red-700'
      : 'bg-safran-accent/20 text-amber-900'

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

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
              Loyers &amp; Argent reçu
            </h1>
            <p className="text-ardoise-gris mt-1 text-sm sm:text-base">
              Voyez qui a payé ce mois-ci, qui est en retard, envoyez un rappel WhatsApp ou un reçu officiel en 1 clic.
            </p>
          </div>
          <Link
            href="/baux"
            className="inline-flex items-center justify-center gap-2 bg-indigo-principal hover:bg-indigo-800 text-white font-black px-5 py-3.5 rounded-2xl shadow-md transition-all text-sm shrink-0 active:scale-95"
          >
            <PlusCircle className="w-5 h-5 text-safran-accent" />
            Noter un loyer payé
          </Link>
        </div>
      </div>

      {/* 3 Grandes Cartes Claires */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-emerald-50 border border-emeraude/25 rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-emeraude/20 rounded-xl text-emeraude">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-emerald-800 uppercase tracking-wider text-[11px]">
                Reçu ce mois
              </h3>
              <p className="text-xs text-emerald-900/70">{formatMois(moisActuel)} {anneeActuelle}</p>
            </div>
          </div>
          <p className="font-display font-black text-2xl sm:text-3xl text-quasi-noir">
            {formatMonnaie(totalEncaisseMois)} <span className="text-sm text-ardoise-gris">FCFA</span>
          </p>
        </div>

        <div className="bg-amber-50 border border-safran-accent/35 rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-safran-accent/25 rounded-xl text-amber-900">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-amber-900 uppercase tracking-wider text-[11px]">
                Reste à recevoir
              </h3>
              <p className="text-xs text-amber-900/70">{formatMois(moisActuel)} {anneeActuelle}</p>
            </div>
          </div>
          <p className="font-display font-black text-2xl sm:text-3xl text-quasi-noir">
            {formatMonnaie(totalEnAttenteMois)} <span className="text-sm text-ardoise-gris">FCFA</span>
          </p>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-red-100 rounded-xl text-red-600">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-red-700 uppercase tracking-wider text-[11px]">
                Total en retard
              </h3>
              <p className="text-xs text-red-700/75">À réclamer</p>
            </div>
          </div>
          <p className="font-display font-black text-2xl sm:text-3xl text-red-600">
            {formatMonnaie(totalRetardsGlobal)} <span className="text-sm text-red-500">FCFA</span>
          </p>
        </div>
      </div>

      {/* Barre de progression d'encaissement */}
      {totalAttenduMois > 0 && (
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <p className="text-xs sm:text-sm font-black text-quasi-noir">
              Taux d&apos;encaissement — {formatMois(moisActuel)} {anneeActuelle}
            </p>
            <span className="text-xs font-black text-indigo-principal bg-indigo-50 px-3 py-1 rounded-full">
              {pctEncaisse} % encaissé
            </span>
          </div>
          <div className="w-full h-3 bg-sable-fond rounded-full overflow-hidden border border-slate-200/60">
            <div
              className="h-full bg-linear-to-r from-emeraude to-teal-400 rounded-full transition-all duration-700"
              style={{ width: `${pctEncaisse}%` }}
            />
          </div>
        </div>
      )}

      {/* Liste des paiements (Cartes Mobile + Tableau Desktop) */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 bg-sable-fond/40">
          <h2 className="font-display font-black text-lg sm:text-xl text-quasi-noir">
            Tous les loyers mois par mois
          </h2>
          <p className="text-xs text-ardoise-gris mt-0.5">
            Appuyez sur une maison pour noter un paiement ou envoyer un rappel.
          </p>
        </div>

        {paiementsList.length === 0 ? (
          <div className="text-center py-16 px-4 bg-sable-fond/20">
            <div className="w-16 h-16 bg-white text-indigo-principal rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-slate-200/70">
              <Wallet className="w-8 h-8" />
            </div>
            <h3 className="font-display text-xl font-black text-quasi-noir mb-2">
              Aucun loyer enregistré pour le moment
            </h3>
            <p className="text-ardoise-gris max-w-md mx-auto mb-6 text-sm">
              Créez d&apos;abord un contrat de location qui relie votre maison à votre locataire pour activer le suivi automatique.
            </p>
            <Link
              href="/baux/nouveau"
              className="inline-flex items-center gap-2 bg-indigo-principal text-white font-black px-6 py-3.5 rounded-2xl shadow-md hover:bg-indigo-800 transition-all text-sm"
            >
              <PlusCircle className="w-4 h-4 text-safran-accent" /> Créer un contrat de location
            </Link>
          </div>
        ) : (
          <>
            {/* VUE MOBILE EN CARTES (sans scroll horizontal) */}
            <div className="md:hidden divide-y divide-slate-100">
              {paiementsList.map((paiement) => (
                <div key={paiement.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-black text-indigo-principal uppercase tracking-wide">
                        {formatMois(paiement.mois)} {paiement.annee}
                      </p>
                      <Link
                        href={`/baux/${paiement.bail_id}`}
                        className="font-bold text-quasi-noir text-base hover:text-indigo-principal block truncate"
                      >
                        {paiement.baux.biens.titre}
                      </Link>
                      <p className="text-xs text-ardoise-gris mt-0.5">
                        Locataire : {paiement.baux.locataires.prenom} {paiement.baux.locataires.nom}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display font-black text-base text-quasi-noir">
                        {formatMonnaie(paiement.montant)} F
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] font-black rounded-full mt-1 ${getBadgeClasses(paiement.statut)}`}
                      >
                        {paiement.statut === 'paye' && <CheckCircle2 className="w-3 h-3" />}
                        {paiement.statut === 'en_retard' && <AlertCircle className="w-3 h-3" />}
                        {paiement.statut === 'en_attente' && <Clock className="w-3 h-3" />}
                        {getStatutLabel(paiement.statut)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {paiement.statut === 'paye' ? (
                      <Link
                        href={`/baux/${paiement.bail_id}/quittance/${paiement.id}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-black bg-indigo-50 text-indigo-principal px-3 py-2.5 rounded-xl"
                      >
                        <FileText className="w-3.5 h-3.5" /> Voir le reçu (Quittance)
                      </Link>
                    ) : (
                      <>
                        {paiement.baux.locataires.telephone && (
                          <a
                            href={generateWhatsAppLink(
                              paiement.baux.locataires.telephone,
                              paiement.statut === 'en_retard' ? 'relance_retard' : 'rappel_loyer',
                              {
                                nom: paiement.baux.locataires.prenom,
                                bien: paiement.baux.biens.titre,
                                montant: paiement.montant,
                                date: `${formatMois(paiement.mois)} ${paiement.annee}`,
                              }
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-black bg-[#25D366] text-white px-3 py-2.5 rounded-xl"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> Rappel WhatsApp
                          </a>
                        )}
                        <Link
                          href={`/baux/${paiement.bail_id}`}
                          className="flex-1 inline-flex items-center justify-center text-xs font-black bg-indigo-principal text-white px-3 py-2.5 rounded-xl"
                        >
                          Noter payé
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* VUE DESKTOP EN TABLEAU */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-sable-fond/60 text-ardoise-gris text-xs uppercase tracking-wider border-b border-slate-100">
                    <th className="p-4 font-bold">Mois du loyer</th>
                    <th className="p-4 font-bold">Maison &amp; Locataire</th>
                    <th className="p-4 font-bold">Montant</th>
                    <th className="p-4 font-bold">État</th>
                    <th className="p-4 font-bold text-right">Actions rapides</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paiementsList.map((paiement) => (
                    <tr key={paiement.id} className="hover:bg-sable-fond/30 transition-colors">
                      <td className="p-4">
                        <span className="font-bold text-quasi-noir block">
                          {formatMois(paiement.mois)} {paiement.annee}
                        </span>
                        {paiement.date_paiement && (
                          <span className="text-xs text-ardoise-gris">
                            Payé le {new Date(paiement.date_paiement).toLocaleDateString('fr-FR')}
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <Link
                          href={`/baux/${paiement.bail_id}`}
                          className="font-bold text-indigo-principal hover:underline block"
                        >
                          {paiement.baux.biens.titre}
                        </Link>
                        <span className="text-xs font-medium text-quasi-noir">
                          {paiement.baux.locataires.prenom} {paiement.baux.locataires.nom}
                        </span>
                      </td>
                      <td className="p-4 font-black text-quasi-noir">
                        {formatMonnaie(paiement.montant)} FCFA
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-black rounded-full ${getBadgeClasses(paiement.statut)}`}
                        >
                          {paiement.statut === 'paye' && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {paiement.statut === 'en_retard' && <AlertCircle className="w-3.5 h-3.5" />}
                          {paiement.statut === 'en_attente' && <Clock className="w-3.5 h-3.5" />}
                          {getStatutLabel(paiement.statut)}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          {paiement.statut === 'paye' ? (
                            <Link
                              href={`/baux/${paiement.bail_id}/quittance/${paiement.id}`}
                              className="inline-flex items-center gap-1 text-xs font-bold bg-indigo-50 text-indigo-principal px-3.5 py-2 rounded-xl hover:bg-indigo-principal hover:text-white transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5" /> Reçu (Quittance)
                            </Link>
                          ) : (
                            <>
                              {paiement.baux.locataires.telephone && (
                                <a
                                  href={generateWhatsAppLink(
                                    paiement.baux.locataires.telephone,
                                    paiement.statut === 'en_retard' ? 'relance_retard' : 'rappel_loyer',
                                    {
                                      nom: paiement.baux.locataires.prenom,
                                      bien: paiement.baux.biens.titre,
                                      montant: paiement.montant,
                                      date: `${formatMois(paiement.mois)} ${paiement.annee}`,
                                    }
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-bold bg-[#25D366]/15 text-[#15803d] px-3.5 py-2 rounded-xl hover:bg-[#25D366] hover:text-white transition-colors"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" /> Rappel WhatsApp
                                </a>
                              )}
                              <Link
                                href={`/baux/${paiement.bail_id}`}
                                className="text-xs font-bold bg-indigo-principal/10 text-indigo-principal px-3.5 py-2 rounded-xl hover:bg-indigo-principal hover:text-white transition-colors"
                              >
                                Noter payé
                              </Link>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
