import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import DemandesCRM from '@/components/DemandesCRM'
import { ArrowLeft } from 'lucide-react'

export default async function DemandesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Récupérer les demandes pour les biens du propriétaire
  const { data: demandes } = await supabase
    .from('contacts_demandes')
    .select('*, biens!inner(titre, proprietaire_id), crm_events(*)')
    .eq('biens.proprietaire_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-4">
        <Link href="/dashboard" className="text-ardoise-gris hover:text-quasi-noir flex items-center gap-2 text-sm font-bold w-fit transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Retour à l&apos;accueil propriétaire
        </Link>
      </div>

      <div className="mb-8 bg-white p-6 sm:p-8 rounded-3xl border border-ardoise-gris/15 shadow-sm">
        <h1 className="font-display text-3xl font-black text-quasi-noir mb-2">
          Clients intéressés par vos maisons
        </h1>
        <p className="text-ardoise-gris text-base">
          Voici toutes les personnes qui ont vu vos annonces et souhaitent vous appeler ou visiter. Appelez-les ou écrivez-leur sur WhatsApp en 1 clic.
        </p>
      </div>
      
      <DemandesCRM initialDemandes={demandes || []} />
    </div>
  )
}
