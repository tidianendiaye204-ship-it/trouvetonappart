import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Bien } from '@/types'
import { Home, PlusCircle } from 'lucide-react'
import ClientAnnoncesTable from './ClientAnnoncesTable'

export default async function AdminAnnoncesPage() {
  const supabase = await createClient()

  const [{ data: annonces, error }, { data: proprietaires }] = await Promise.all([
    supabase
      .from('biens')
      .select(`
        *,
        profiles!proprietaire_id(nom, telephone, is_verified)
      `)
      .order('created_at', { ascending: false }),
    supabase
      .from('profiles')
      .select('id, nom, telephone, role')
      .order('nom', { ascending: true }),
  ])

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl">
        Erreur de chargement des annonces : {error.message}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir mb-1 flex items-center gap-2.5">
            <Home className="w-7 h-7 text-indigo-principal" />
            Modération, Conciergerie &amp; 1ère Page
          </h1>
          <p className="text-ardoise-gris text-sm">
            Validez, placez en 1ère page, ou publiez une annonce reçue sur WhatsApp et attribuez-la en 1 clic à son propriétaire.
          </p>
        </div>

        <Link
          href="/mes-annonces/nouveau"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white px-5 py-3 font-black text-xs sm:text-sm shadow-sm transition-colors shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-safran-accent" />
          Publier pour un propriétaire
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <ClientAnnoncesTable
          initialAnnonces={annonces as Bien[]}
          proprietaires={(proprietaires || []) as { id: string; nom: string; telephone: string | null; role: string }[]}
        />
      </div>
    </div>
  )
}
