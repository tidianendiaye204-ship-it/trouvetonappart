import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { CheckCircle2, AlertCircle, Clock, TrendingUp, Wallet, ArrowLeft, PlusCircle, MessageCircle, FileText } from 'lucide-react'
import { generateWhatsAppLink } from '@/lib/whatsapp'

export default async function FinancesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Génération automatique des paiements manquants et mise à jour des retards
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
    console.error("Erreur de récupération des finances:", error)
  }

  const paiementsList = paiements || []
  
  const moisActuel = new Date().getMonth() + 1
  const anneeActuelle = new Date().getFullYear()

  let totalEncaisseMois = 0
  let totalEnAttenteMois = 0
  let totalRetardsGlobal = 0

  paiementsList.forEach(p => {
    if (p.statut === 'en_retard') {
      totalRetardsGlobal += p.montant
    }
    
    if (p.mois === moisActuel && p.annee === anneeActuelle) {
      if (p.statut === 'paye') {
        totalEncaisseMois += p.montant
      } else if (p.statut === 'en_attente') {
        totalEnAttenteMois += p.montant
      }
    }
  })

  const formatMois = (mois: number) => {
    const moisNoms = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']
    return moisNoms[mois - 1]
  }

  const formatMonnaie = (montant: number) => {
    return new Intl.NumberFormat('fr-SN').format(montant)
  }

  const getStatutLabel = (statut: string) => {
    if (statut === 'paye') return 'Payé'
    if (statut === 'en_retard') return 'En retard'
    return 'Pas encore payé'
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <div>
        <Link href="/dashboard" className="text-ardoise-gris hover:text-quasi-noir flex items-center gap-2 text-sm font-bold w-fit transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          Retour à l&apos;accueil propriétaire
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-ardoise-gris/15 shadow-sm">
          <div>
            <h1 className="font-display text-3xl font-black text-quasi-noir">
              Loyers & Argent reçu
            </h1>
            <p className="text-ardoise-gris mt-1 text-base">
              Voyez qui a payé son loyer ce mois-ci, qui est en retard, et envoyez un rappel WhatsApp ou un reçu (quittance) en 1 clic.
            </p>
          </div>
          <Link 
            href="/baux" 
            className="inline-flex items-center justify-center gap-2 bg-indigo-principal hover:bg-indigo-600 text-white font-bold px-5 py-3.5 rounded-2xl shadow-md transition-all text-sm shrink-0"
          >
            <PlusCircle className="w-5 h-5" />
            Noter un loyer payé
          </Link>
        </div>
      </div>

      {/* 3 Grandes Cartes Claires */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-emeraude/10 border border-emeraude/25 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-emeraude/20 rounded-xl text-emeraude">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-emeraude uppercase tracking-wider text-xs">Argent déjà reçu</h3>
              <p className="text-xs text-quasi-noir/70">Ce mois ({formatMois(moisActuel)})</p>
            </div>
          </div>
          <p className="font-display font-black text-3xl text-quasi-noir">{formatMonnaie(totalEncaisseMois)} <span className="text-lg text-ardoise-gris">FCFA</span></p>
        </div>

        <div className="bg-safran-accent/15 border border-safran-accent/30 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-safran-accent/25 rounded-xl text-quasi-noir">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-quasi-noir uppercase tracking-wider text-xs">Reste à recevoir</h3>
              <p className="text-xs text-quasi-noir/70">Ce mois ({formatMois(moisActuel)})</p>
            </div>
          </div>
          <p className="font-display font-black text-3xl text-quasi-noir">{formatMonnaie(totalEnAttenteMois)} <span className="text-lg text-ardoise-gris">FCFA</span></p>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-red-100 rounded-xl text-red-600">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-red-600 uppercase tracking-wider text-xs">Total des loyers en retard</h3>
              <p className="text-xs text-red-700/70">À réclamer aux locataires</p>
            </div>
          </div>
          <p className="font-display font-black text-3xl text-red-600">{formatMonnaie(totalRetardsGlobal)} <span className="text-lg text-red-500">FCFA</span></p>
        </div>
      </div>

      {/* Liste des paiements */}
      <div className="bg-white rounded-3xl border border-ardoise-gris/15 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-ardoise-gris/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-sable-fond/30">
          <div>
            <h2 className="font-bold text-xl text-quasi-noir">Liste de tous les loyers mois par mois</h2>
            <p className="text-xs text-ardoise-gris mt-0.5">Cliquez sur le nom de la maison pour marquer un loyer comme payé.</p>
          </div>
        </div>

        {paiementsList.length === 0 ? (
          <div className="text-center py-16 px-4 bg-sable-fond/20">
            <div className="w-16 h-16 bg-white text-indigo-principal rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-ardoise-gris/10">
              <Wallet className="w-8 h-8" />
            </div>
            <h3 className="font-display text-xl font-bold text-quasi-noir mb-2">Aucun loyer enregistré pour le moment</h3>
            <p className="text-ardoise-gris max-w-md mx-auto mb-6 text-sm">
              Pour suivre vos loyers automatiquement, créez d&apos;abord un contrat de location qui relie votre maison à votre locataire.
            </p>
            <Link href="/baux/nouveau" className="inline-flex items-center gap-2 bg-indigo-principal text-white font-bold px-6 py-3 rounded-2xl shadow-md hover:bg-indigo-600 transition-all text-sm">
              <PlusCircle className="w-4 h-4" /> Créer un contrat de location
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-sable-fond/50 text-ardoise-gris text-xs uppercase tracking-wider border-b border-ardoise-gris/10">
                  <th className="p-4 font-bold">Mois du loyer</th>
                  <th className="p-4 font-bold">Maison & Locataire</th>
                  <th className="p-4 font-bold">Montant</th>
                  <th className="p-4 font-bold">État du paiement</th>
                  <th className="p-4 font-bold text-right">Actions rapides</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ardoise-gris/10">
                {paiementsList.map((paiement) => (
                  <tr key={paiement.id} className="hover:bg-sable-fond/20 transition-colors">
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-quasi-noir">{formatMois(paiement.mois)} {paiement.annee}</span>
                        {paiement.date_paiement && (
                          <span className="text-xs text-ardoise-gris">Payé le {new Date(paiement.date_paiement).toLocaleDateString('fr-FR')}</span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col">
                        <Link href={`/baux/${paiement.bail_id}`} className="font-bold text-indigo-principal hover:underline">
                          {paiement.baux.biens.titre}
                        </Link>
                        <span className="text-sm font-medium text-quasi-noir">
                          👤 {paiement.baux.locataires.prenom} {paiement.baux.locataires.nom}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 font-black text-quasi-noir">
                      {formatMonnaie(paiement.montant)} FCFA
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-full ${
                        paiement.statut === 'paye' ? 'bg-emeraude/15 text-emeraude' : 
                        paiement.statut === 'en_retard' ? 'bg-red-100 text-red-700' : 'bg-safran-accent/20 text-quasi-noir'
                      }`}>
                        {paiement.statut === 'paye' && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {paiement.statut === 'en_retard' && <AlertCircle className="w-3.5 h-3.5" />}
                        {paiement.statut === 'en_attente' && <Clock className="w-3.5 h-3.5" />}
                        {getStatutLabel(paiement.statut)}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        {paiement.statut === 'paye' && (
                          <Link 
                            href={`/baux/${paiement.bail_id}/quittance/${paiement.id}`}
                            className="inline-flex items-center gap-1 text-xs font-bold bg-indigo-principal/10 text-indigo-principal px-3.5 py-2 rounded-xl hover:bg-indigo-principal hover:text-white transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" /> Reçu (Quittance)
                          </Link>
                        )}
                        {paiement.statut === 'en_retard' && (
                          <>
                            <a 
                              href={paiement.baux.locataires.telephone ? generateWhatsAppLink(paiement.baux.locataires.telephone, 'relance_retard', {
                                nom: paiement.baux.locataires.prenom,
                                bien: paiement.baux.biens.titre,
                                montant: paiement.montant,
                                date: `${formatMois(paiement.mois)} ${paiement.annee}`
                              }) : '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold bg-[#25D366] text-white px-3.5 py-2 rounded-xl hover:brightness-105 transition-all"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> Rappel WhatsApp
                            </a>
                            <Link 
                              href={`/baux/${paiement.bail_id}`}
                              className="text-xs font-bold bg-sable-fond text-quasi-noir px-3.5 py-2 rounded-xl hover:bg-ardoise-gris/20 transition-colors"
                            >
                              Noter payé
                            </Link>
                          </>
                        )}
                        {paiement.statut === 'en_attente' && (
                          <>
                            <a 
                              href={paiement.baux.locataires.telephone ? generateWhatsAppLink(paiement.baux.locataires.telephone, 'rappel_loyer', {
                                nom: paiement.baux.locataires.prenom,
                                bien: paiement.baux.biens.titre,
                                montant: paiement.montant,
                                date: `${formatMois(paiement.mois)} ${paiement.annee}`
                              }) : '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold bg-[#25D366]/15 text-[#1da851] px-3.5 py-2 rounded-xl hover:bg-[#25D366] hover:text-white transition-colors"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> Rappel WhatsApp
                            </a>
                            <Link 
                              href={`/baux/${paiement.bail_id}`}
                              className="text-xs font-bold bg-indigo-50 text-indigo-principal px-3.5 py-2 rounded-xl hover:bg-indigo-principal hover:text-white transition-colors"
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
        )}
      </div>
    </div>
  )
}
