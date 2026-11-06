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
    <div className="flex min-h-screen bg-sable-fond pt-20">
      {/* Sidebar / Bottom Nav (Délégué au composant client) */}
      <ProprietaireNav />

      {/* Main Content Area */}
      {/* Sur desktop, on décale le contenu de la largeur de la sidebar (ml-64).
          Sur mobile, on ajoute un padding en bas (pb-20) pour ne pas cacher 
          le contenu derrière la tab bar inférieure. */}
      <div className="flex-1 md:ml-64 pb-20 md:pb-8 w-full">
        <div className="min-h-full">
          {children}
        </div>
      </div>
    </div>
  )
}
