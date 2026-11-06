import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { BellRing, ArrowLeft } from 'lucide-react'
import AutomationsClient from './AutomationsClient'

export default async function AutomationsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  let { data: preferences } = await supabase
    .from('automations_preferences')
    .select('*')
    .eq('profil_id', user.id)
    .single()

  if (!preferences) {
    const { data: newPref } = await supabase
      .from('automations_preferences')
      .insert({ profil_id: user.id })
      .select()
      .single()
    preferences = newPref
  }

  const { data: history } = await supabase
    .from('automations_history')
    .select('*')
    .eq('profil_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <Link href="/dashboard" className="text-ardoise-gris hover:text-quasi-noir flex items-center gap-2 text-sm font-bold w-fit transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Retour à l&apos;accueil propriétaire
        </Link>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-ardoise-gris/15 shadow-sm">
        <h1 className="font-display text-3xl font-black text-quasi-noir mb-2 flex items-center gap-3">
          <BellRing className="w-8 h-8 text-indigo-principal" /> Rappels Automatiques (WhatsApp & Email)
        </h1>
        <p className="text-ardoise-gris text-base">
          Cochez les cases ci-dessous pour que l&apos;application envoie toute seule un message poli à vos locataires en retard ou aux clients intéressés.
        </p>
      </div>

      <AutomationsClient initialPreferences={preferences} initialHistory={history || []} />
      
    </div>
  )
}
