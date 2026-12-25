import { createClient } from '@/lib/supabase/server'
import { Signalement } from '@/types'
import ClientSignalementsTable from './ClientSignalementsTable'

export default async function AdminSignalementsPage() {
  const supabase = await createClient()

  const { data: signalements, error } = await supabase
    .from('signalements')
    .select(`
      *,
      biens(titre, ville, proprietaire_id),
      profiles(nom)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    return <div>Erreur de chargement des signalements: {error.message}</div>
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
        <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir mb-1">Signalements</h1>
        <p className="text-ardoise-gris text-sm">Gérez les alertes et rapports de la communauté concernant les annonces.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-xs border border-slate-200/80 overflow-hidden">
        <ClientSignalementsTable initialSignalements={signalements as Signalement[]} />
      </div>
    </div>
  )
}
