import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { FileText, PlusCircle, ArrowLeft } from 'lucide-react'

export default async function BauxPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  await supabase.rpc('generer_paiements_automatiques', { p_proprietaire_id: user.id })

  const { data: baux } = await supabase
    .from('baux')
    .select(`
      *,
      biens!inner(titre, proprietaire_id),
      locataires(prenom, nom)
    `)
    .eq('biens.proprietaire_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <Link href="/dashboard" className="text-ardoise-gris hover:text-quasi-noir flex items-center gap-2 text-sm font-bold w-fit transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Retour à l&apos;accueil propriétaire
        </Link>
      </div>

      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-ardoise-gris/15 shadow-sm">
        <div>
          <h1 className="font-display text-3xl font-black text-quasi-noir">Mes Contrats de Location</h1>
          <p className="text-ardoise-gris mt-1 text-base">
            Un contrat relie l&apos;une de vos maisons à un locataire avec le montant de son loyer mensuel.
          </p>
        </div>
        <div className="flex gap-4 shrink-0">
          <Link
            href="/baux/nouveau"
            className="flex items-center gap-2 rounded-2xl bg-indigo-principal text-white px-6 py-3.5 font-bold shadow-md hover:bg-indigo-600 transition-all active:scale-95 text-sm sm:text-base"
          >
            <PlusCircle className="w-5 h-5" />
            Nouveau Contrat
          </Link>
        </div>
      </div>

      {!baux || baux.length === 0 ? (
        <div className="text-center py-20 px-4 bg-white rounded-3xl border-2 border-dashed border-ardoise-gris/30">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-principal rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="font-display text-xl font-bold text-quasi-noir mb-2">Aucun contrat de location pour l&apos;instant</h3>
          <p className="text-ardoise-gris mb-6 max-w-md mx-auto">
            Créez un contrat en choisissant votre locataire et la maison qu&apos;il occupe pour suivre facilement ses paiements chaque mois.
          </p>
          <Link href="/baux/nouveau" className="inline-flex items-center gap-2 rounded-2xl bg-indigo-principal text-white px-6 py-3.5 font-bold shadow-md hover:bg-indigo-600 transition-all">
            <PlusCircle className="w-5 h-5" />
            Créer mon premier contrat
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-ardoise-gris/15 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-ardoise-gris">
              <thead className="bg-sable-fond border-b border-ardoise-gris/10 text-quasi-noir">
                <tr>
                  <th className="px-6 py-4 font-bold font-display">Locataire</th>
                  <th className="px-6 py-4 font-bold font-display">Maison / Logement</th>
                  <th className="px-6 py-4 font-bold font-display">Loyer par mois</th>
                  <th className="px-6 py-4 font-bold font-display">Dates</th>
                  <th className="px-6 py-4 font-bold font-display">État</th>
                  <th className="px-6 py-4 font-bold font-display text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ardoise-gris/10">
                {baux.map((bail: any) => (
                  <tr key={bail.id} className="hover:bg-sable-fond/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-quasi-noir text-base">👤 {bail.locataires?.prenom} {bail.locataires?.nom}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-quasi-noir font-medium">🏠 {bail.biens?.titre}</div>
                    </td>
                    <td className="px-6 py-4 font-black text-emeraude text-base">
                      {new Intl.NumberFormat('fr-SN').format(bail.loyer_mensuel)} FCFA
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs text-ardoise-gris whitespace-nowrap">
                        Début : {new Date(bail.date_debut).toLocaleDateString('fr-FR')}
                        <br/>
                        Fin : {bail.date_fin ? new Date(bail.date_fin).toLocaleDateString('fr-FR') : 'En cours'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 text-xs font-bold rounded-full border ${
                        bail.statut === 'actif' ? 'bg-emeraude/10 text-emeraude border-emeraude/20' : 
                        bail.statut === 'termine' ? 'bg-ardoise-gris/10 text-ardoise-gris border-ardoise-gris/20' : 'bg-red-50 text-red-600 border-red-200'
                      }`}>
                        {bail.statut === 'actif' ? 'En cours' : bail.statut === 'termine' ? 'Terminé' : 'Arrêté'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/baux/${bail.id}`} className="inline-flex items-center px-4 py-2 rounded-xl bg-indigo-50 text-indigo-principal hover:bg-indigo-principal hover:text-white font-bold text-xs transition-colors">
                        Gérer les loyers & reçus
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
