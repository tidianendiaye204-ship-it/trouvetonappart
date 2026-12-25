import ProprietaireNav from '@/components/ProprietaireNav'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function ProprietaireLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen bg-sable-fond pt-19 sm:pt-21">
      {/* Sidebar Desktop / Bottom Bar & Drawer Mobile */}
      <ProprietaireNav />

      {/* Contenu principal */}
      <div className="flex-1 md:ml-68 pb-24 md:pb-10 w-full min-w-0">
        <div className="min-h-full">
          {children}
        </div>
      </div>
    </div>
  )
}
