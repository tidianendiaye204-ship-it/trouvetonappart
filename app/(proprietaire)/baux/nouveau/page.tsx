import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowLeft } from 'lucide-react'
import FormBail from './FormBail'

export default async function NouveauBailPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const [{ data: biens }, { data: locataires }] = await Promise.all([
    supabase
      .from('biens')
      .select('id, titre, prix')
      .eq('proprietaire_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('locataires')
      .select('id, prenom, nom')
      .eq('proprietaire_id', user.id)
      .order('created_at', { ascending: false }),
  ])

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 lg:p-8 space-y-5">
      <Link
        href="/baux"
        className="text-ardoise-gris hover:text-indigo-principal inline-flex items-center gap-2 text-sm font-bold transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Mes contrats
      </Link>

      <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
        Nouveau contrat de location
      </h1>

      <FormBail biens={biens || []} locataires={locataires || []} />
    </div>
  )
}
