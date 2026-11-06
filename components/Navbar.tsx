import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import BoutonNavFavoris from './BoutonNavFavoris'
import NotificationBell from './NotificationBell'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let isAdmin = false
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    isAdmin = profile?.role === 'admin'
  }

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/85 backdrop-blur-xl border-b border-ardoise-gris/10 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center group">
          <Image 
            src="/logo.jpg" 
            alt="TrouveTonAppart Logo" 
            width={180} 
            height={40} 
            className="group-hover:scale-105 transition-transform h-10 w-auto object-contain mix-blend-multiply"
            style={{ width: 'auto', height: 'auto' }}
          />
        </Link>

        <div className="flex gap-2 sm:gap-3 md:gap-6 items-center">
          <div className="hidden lg:flex gap-6 items-center">
            <Link href="/#comment-ca-marche" className="text-sm font-bold text-ardoise-gris hover:text-indigo-principal transition-colors">
              Comment ça marche
            </Link>
            <Link href="/#fonctionnalites" className="text-sm font-bold text-ardoise-gris hover:text-indigo-principal transition-colors">
              Pourquoi nous choisir
            </Link>
            <Link href="/tarifs" className="text-sm font-bold text-ardoise-gris hover:text-indigo-principal transition-colors">
              Tarifs Propriétaires
            </Link>
            <Link href="/contact" className="text-sm font-bold text-ardoise-gris hover:text-indigo-principal transition-colors">
              Aide & Contact
            </Link>
          </div>
          
          <div className="h-6 w-px bg-ardoise-gris/20 hidden lg:block"></div>

          <Link href="/recherche" className="bg-indigo-principal text-white px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md shadow-indigo-principal/25 hover:bg-indigo-600 transition-all active:scale-95">
            <span className="hidden sm:inline">Chercher un logement</span>
            <span className="sm:hidden">Chercher</span>
          </Link>
          
          <BoutonNavFavoris />

          {isAdmin && (
            <Link href="/admin" className="bg-red-50 text-red-600 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all active:scale-95">
              Admin
            </Link>
          )}

          {user ? (
            <>
              <NotificationBell userId={user.id} />
              <Link href="/dashboard" className="bg-white border-2 border-indigo-principal text-indigo-principal px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-sm hover:bg-indigo-50 transition-all active:scale-95">
                Mon Espace Propriétaire
              </Link>
            </>
          ) : (
            <Link href="/login" className="bg-white border-2 border-ardoise-gris/30 text-quasi-noir px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-sm hover:border-quasi-noir transition-all active:scale-95">
              Espace Propriétaire
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
