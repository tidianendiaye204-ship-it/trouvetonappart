import { createClient } from '@/lib/supabase/server'
import { Bien } from '@/types'
import { Home } from 'lucide-react'
import ClientAnnoncesTable from './ClientAnnoncesTable'

export default async function AdminAnnoncesPage() {
  const supabase = await createClient()

  const { data: annonces, error } = await supabase
    .from('biens')
    .select(`
      *,
      profiles!proprietaire_id(nom, telephone, is_verified)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl">
        Erreur de chargement des annonces : {error.message}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
        <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir mb-1 flex items-center gap-2.5">
          <Home className="w-7 h-7 text-indigo-principal" />
          Modération &amp; Mise en 1ère Page
        </h1>
        <p className="text-ardoise-gris text-sm">
          Validez, certifiez les photos, rejetez ou placez une annonce en 1ère page pendant 7, 14 ou 30 jours.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <ClientAnnoncesTable initialAnnonces={annonces as Bien[]} />
      </div>
    </div>
  )
}
