import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowLeft, CheckCircle2, AlertCircle, Clock, FileText, ClipboardCheck } from 'lucide-react'
import FormPaiement from './FormPaiement'
import BoutonSupprimerBail from '@/components/BoutonSupprimerBail'
import BoutonLienPaiement from '@/components/BoutonLienPaiement'
import BoutonWhatsApp from '@/components/BoutonWhatsApp'

export default async function BailDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: bail } = await supabase
    .from('baux')
    .select(`
      *,
      biens(titre, adresse),
      locataires(prenom, nom, telephone, email)
    `)
    .eq('id', id)
    .single()

  if (!bail) {
    return <div className="p-8 text-center text-red-500 font-bold">Contrat introuvable.</div>
  }

  const { data: paiements } = await supabase
    .from('paiements')
    .select('*')
    .eq('bail_id', bail.id)
    .order('annee', { ascending: false })
    .order('mois', { ascending: false })

  const formatMois = (mois: number) => {
    const moisNoms = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']
    return moisNoms[mois - 1]
  }

  const getStatutLabel = (statut: string) => {
    if (statut === 'paye') return 'Payé'
    if (statut === 'en_retard') return 'En retard'
    return 'Pas encore payé'
  }

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <Link href="/baux" className="text-ardoise-gris hover:text-quasi-noir flex items-center gap-2 text-sm font-bold w-fit transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Retour à mes contrats
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-ardoise-gris/15 overflow-hidden shadow-sm mb-8">
        <div className="p-6 md:p-8 border-b border-ardoise-gris/10 bg-sable-fond/50 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
          <div>
            <h1 className="font-display text-2xl font-black text-quasi-noir mb-1">Détails du Contrat de Location</h1>
            <p className="text-indigo-principal font-bold text-lg">{bail.biens?.titre}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/baux/${bail.id}/contrat`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-principal text-white hover:bg-indigo-800 text-xs font-black shadow-2xs transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              Contrat PDF
            </Link>
            <Link
              href={`/baux/${bail.id}/etat-des-lieux`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-quasi-noir hover:border-indigo-principal/40 hover:text-indigo-principal text-xs font-black shadow-2xs transition-colors"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-indigo-principal" />
              État des lieux PDF
            </Link>
            <span className={`px-4 py-2 text-xs font-bold rounded-full ${
              bail.statut === 'actif' ? 'bg-emeraude/15 text-emeraude' : 
              bail.statut === 'termine' ? 'bg-ardoise-gris/10 text-ardoise-gris' : 'bg-red-100 text-red-600'
            }`}>
              {bail.statut === 'actif' ? 'Contrat en cours' : bail.statut === 'termine' ? 'Contrat terminé' : 'Contrat arrêté'}
            </span>
            <BoutonSupprimerBail id={bail.id} />
          </div>
        </div>

        <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-xs font-bold text-ardoise-gris uppercase tracking-wider mb-3">Locataire</h3>
            <div className="bg-sable-fond p-5 rounded-2xl border border-ardoise-gris/10">
              <p className="font-black text-quasi-noir text-lg">{bail.locataires?.prenom} {bail.locataires?.nom}</p>
              <p className="text-quasi-noir font-medium mt-2">Tél. : {bail.locataires?.telephone}</p>
              {bail.locataires?.email && <p className="text-ardoise-gris text-sm mt-1">Email : {bail.locataires?.email}</p>}
            </div>
          </div>
          
          <div>
            <h3 className="text-xs font-bold text-ardoise-gris uppercase tracking-wider mb-3">Montant du Loyer</h3>
            <div className="bg-indigo-principal/5 p-5 rounded-2xl border border-indigo-principal/15 text-indigo-principal">
              <p className="text-xs font-bold uppercase mb-1 text-indigo-principal/70">Loyer à payer chaque mois</p>
              <p className="font-display font-black text-2xl">{new Intl.NumberFormat('fr-SN').format(bail.loyer_mensuel)} FCFA</p>
              <div className="mt-3 text-xs font-bold text-indigo-principal/80">
                <p>Date d&apos;entrée : {new Date(bail.date_debut).toLocaleDateString('fr-FR')}</p>
                {bail.date_fin && <p>Date de fin : {new Date(bail.date_fin).toLocaleDateString('fr-FR')}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="font-display text-xl font-black text-quasi-noir mb-4">Mois payés et mois en attente</h2>
          
          {!paiements || paiements.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-ardoise-gris/30">
              <p className="text-ardoise-gris font-medium">Aucun loyer enregistré pour ce contrat.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {paiements.map(paiement => (
                <div key={paiement.id} className="bg-white p-5 rounded-2xl border border-ardoise-gris/15 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm hover:border-ardoise-gris/30 transition-colors">
                  <div className="flex items-center gap-4">
                    {paiement.statut === 'paye' ? (
                      <CheckCircle2 className="w-10 h-10 text-emeraude bg-emeraude/10 rounded-full p-2 shrink-0" />
                    ) : paiement.statut === 'en_retard' ? (
                      <AlertCircle className="w-10 h-10 text-red-500 bg-red-50 rounded-full p-2 shrink-0" />
                    ) : (
                      <Clock className="w-10 h-10 text-safran-accent bg-safran-accent/15 rounded-full p-2 shrink-0" />
                    )}
                    <div>
                      <h4 className="font-black text-quasi-noir text-lg">{formatMois(paiement.mois)} {paiement.annee}</h4>
                      <p className="text-xs font-medium text-ardoise-gris">
                        {paiement.statut === 'paye' && paiement.date_paiement ? `Payé le ${new Date(paiement.date_paiement).toLocaleDateString('fr-FR')}` : 'En attente du règlement'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 md:w-auto w-full border-t md:border-t-0 border-ardoise-gris/10 pt-4 md:pt-0">
                    <div className="text-left md:text-right">
                      <p className="font-black text-quasi-noir">{new Intl.NumberFormat('fr-SN').format(paiement.montant)} FCFA</p>
                      <p className={`text-xs font-bold ${
                        paiement.statut === 'paye' ? 'text-emeraude' : 
                        paiement.statut === 'en_retard' ? 'text-red-600' : 'text-quasi-noir'
                      }`}>
                        {getStatutLabel(paiement.statut)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {paiement.statut === 'paye' ? (
                        <Link 
                          href={`/baux/${bail.id}/quittance/${paiement.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold bg-indigo-principal/10 text-indigo-principal px-3.5 py-2 rounded-xl hover:bg-indigo-principal hover:text-white transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" /> Reçu (Quittance)
                        </Link>
                      ) : (
                        <BoutonLienPaiement paiementId={paiement.id} />
                      )}
                      
                      {(paiement.statut === 'en_retard' || paiement.statut === 'en_attente') && bail.locataires?.prenom && (
                        <BoutonWhatsApp 
                          locataireNom={bail.locataires.prenom}
                          mois={formatMois(paiement.mois)}
                          annee={paiement.annee}
                          montant={paiement.montant}
                          paiementId={paiement.id}
                          telephone={bail.locataires.telephone}
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="font-display text-xl font-black text-quasi-noir mb-4">Noter un loyer reçu</h2>
          <FormPaiement bailId={bail.id} loyerMensuel={bail.loyer_mensuel} />
        </div>
      </div>
    </div>
  )
}
