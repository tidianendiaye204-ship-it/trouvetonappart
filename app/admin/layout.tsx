import { ReactNode } from 'react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminNav from '@/components/AdminNav'

export const metadata = {
  title: 'Administration | TrouveTonAppartement',
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role, statut_compte')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin' || profile.statut_compte !== 'actif') {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-sable-fond flex flex-col md:flex-row">
      <AdminNav />
      {/* Contenu principal */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
