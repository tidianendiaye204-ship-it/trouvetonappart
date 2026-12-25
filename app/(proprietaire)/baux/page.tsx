import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { FileText, PlusCircle, ArrowLeft, Calendar, ArrowRight, ClipboardCheck } from 'lucide-react'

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

  const formatStatut = (statut: string) =>
    statut === 'actif' ? 'En cours' : statut === 'termine' ? 'Terminé' : 'Arrêté'

  const getBadgeStyle = (statut: string) =>
    statut === 'actif'
      ? 'bg-emeraude/15 text-emeraude border-emeraude/25'
      : statut === 'termine'
        ? 'bg-slate-100 text-ardoise-gris border-slate-200'
        : 'bg-red-50 text-red-600 border-red-200'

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

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
              Mes Contrats de Location
            </h1>
            <p className="text-ardoise-gris mt-1 text-sm sm:text-base">
              Un contrat relie l&apos;une de vos maisons à un locataire avec le montant de son loyer mensuel.
            </p>
          </div>
          <Link
            href="/baux/nouveau"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white px-6 py-3.5 font-black shadow-md transition-all active:scale-95 text-sm shrink-0"
          >
            <PlusCircle className="w-5 h-5 text-safran-accent" />
            Nouveau Contrat
          </Link>
        </div>
      </div>

      {!baux || baux.length === 0 ? (
        <div className="text-center py-16 sm:py-20 px-4 bg-white rounded-3xl border-2 border-dashed border-slate-200">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-principal rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xs">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="font-display text-xl font-black text-quasi-noir mb-2">
            Aucun contrat de location pour l&apos;instant
          </h3>
          <p className="text-ardoise-gris mb-6 max-w-md mx-auto text-sm">
            Créez un contrat en choisissant votre locataire et la maison qu&apos;il occupe pour suivre facilement ses paiements chaque mois.
          </p>
          <Link
            href="/baux/nouveau"
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-principal text-white px-6 py-3.5 font-black shadow-md hover:bg-indigo-800 transition-all text-sm"
          >
            <PlusCircle className="w-5 h-5 text-safran-accent" />
            Créer mon premier contrat
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
          {/* VUE MOBILE EN CARTES */}
          <div className="md:hidden divide-y divide-slate-100">
            {baux.map((bail: any) => (
              <div key={bail.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display font-black text-quasi-noir text-base truncate">
                      {bail.locataires?.prenom} {bail.locataires?.nom}
                    </p>
                    <p className="text-xs font-semibold text-ardoise-gris truncate mt-0.5">
                      {bail.biens?.titre}
                    </p>
                  </div>
                  <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-full border shrink-0 ${getBadgeStyle(bail.statut)}`}>
                    {formatStatut(bail.statut)}
                  </span>
                </div>

                <div className="flex items-center justify-between bg-sable-fond rounded-xl px-3.5 py-2.5">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-ardoise-gris">Loyer / mois</p>
                    <p className="font-display font-black text-emeraude text-base">
                      {new Intl.NumberFormat('fr-SN').format(bail.loyer_mensuel)} FCFA
                    </p>
                  </div>
                  <div className="text-right text-[11px] text-ardoise-gris">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {new Date(bail.date_debut).toLocaleDateString('fr-FR')}
                    </span>
                    <p>{bail.date_fin ? `Fin : ${new Date(bail.date_fin).toLocaleDateString('fr-FR')}` : 'Sans fin fixée'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <Link
                    href={`/baux/${bail.id}/contrat`}
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl bg-sable-fond border border-slate-200 text-quasi-noir font-bold text-[11px]"
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-principal shrink-0" />
                    Contrat
                  </Link>
                  <Link
                    href={`/baux/${bail.id}/etat-des-lieux`}
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl bg-sable-fond border border-slate-200 text-quasi-noir font-bold text-[11px]"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5 text-indigo-principal shrink-0" />
                    État lieux
                  </Link>
                  <Link
                    href={`/baux/${bail.id}`}
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2.5 rounded-xl bg-indigo-principal text-white font-black text-[11px]"
                  >
                    Loyers <ArrowRight className="w-3 h-3 shrink-0" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* VUE DESKTOP EN TABLEAU */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm text-ardoise-gris">
              <thead className="bg-sable-fond/60 border-b border-slate-100 text-quasi-noir text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-bold">Locataire</th>
                  <th className="px-6 py-4 font-bold">Maison / Logement</th>
                  <th className="px-6 py-4 font-bold">Loyer par mois</th>
                  <th className="px-6 py-4 font-bold">Dates</th>
                  <th className="px-6 py-4 font-bold">État</th>
                  <th className="px-6 py-4 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {baux.map((bail: any) => (
                  <tr key={bail.id} className="hover:bg-sable-fond/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-quasi-noir text-base">
                        {bail.locataires?.prenom} {bail.locataires?.nom}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-quasi-noir font-semibold">{bail.biens?.titre}</div>
                    </td>
                    <td className="px-6 py-4 font-black text-emeraude text-base">
                      {new Intl.NumberFormat('fr-SN').format(bail.loyer_mensuel)} FCFA
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs text-ardoise-gris whitespace-nowrap">
                        Début : {new Date(bail.date_debut).toLocaleDateString('fr-FR')}
                        <br />
                        Fin : {bail.date_fin ? new Date(bail.date_fin).toLocaleDateString('fr-FR') : 'En cours'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 text-xs font-black rounded-full border ${getBadgeStyle(bail.statut)}`}>
                        {formatStatut(bail.statut)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Link
                          href={`/baux/${bail.id}/contrat`}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sable-fond border border-slate-200 text-quasi-noir hover:border-indigo-principal/40 hover:text-indigo-principal font-bold text-xs transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Contrat
                        </Link>
                        <Link
                          href={`/baux/${bail.id}/etat-des-lieux`}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sable-fond border border-slate-200 text-quasi-noir hover:border-indigo-principal/40 hover:text-indigo-principal font-bold text-xs transition-colors"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          État des lieux
                        </Link>
                        <Link
                          href={`/baux/${bail.id}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-principal hover:bg-indigo-principal hover:text-white font-bold text-xs transition-colors"
                        >
                          Loyers <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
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
