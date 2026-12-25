import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import BoutonNavFavoris from './BoutonNavFavoris'
import NotificationBell from './NotificationBell'
import { PlusCircle, Search, LayoutDashboard, Shield, UserCheck } from 'lucide-react'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let isAdmin = false
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    isAdmin = profile?.role === 'admin'
  }

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/92 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_2px_20px_-4px_rgba(15,23,42,0.05)] transition-all duration-300">
      {/* Fine bande tricolore / accent en haut pour l'identité Sénégal & marque */}
      <div className="h-1 w-full bg-linear-to-r from-indigo-principal via-safran-accent to-emeraude" />

      <div className="max-w-7xl mx-auto flex h-18 sm:h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo officiel */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <Image
            src="/logo.jpg"
            alt="TrouveTonAppart Sénégal"
            width={190}
            height={44}
            priority
            className="group-hover:scale-[1.02] transition-transform h-9 sm:h-11 w-auto object-contain mix-blend-multiply"
            style={{ width: 'auto' }}
          />
        </Link>

        {/* Liens centraux desktop */}
        <div className="hidden lg:flex items-center gap-1 bg-sable-fond p-1.5 rounded-full border border-slate-200/70">
          <Link
            href="/recherche"
            className="px-4 py-1.5 rounded-full text-sm font-bold text-quasi-noir hover:bg-white hover:text-indigo-principal hover:shadow-2xs transition-all flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5 text-indigo-principal" />
            Explorer les biens
          </Link>
          <Link
            href="/#comment-ca-marche"
            className="px-4 py-1.5 rounded-full text-sm font-semibold text-ardoise-gris hover:bg-white hover:text-quasi-noir transition-all"
          >
            Comment ça marche
          </Link>
          <Link
            href="/tarifs"
            className="px-4 py-1.5 rounded-full text-sm font-semibold text-ardoise-gris hover:bg-white hover:text-quasi-noir transition-all flex items-center gap-1.5"
          >
            Tarifs
            <span className="bg-emeraude/15 text-emeraude text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
              100% Gratuit
            </span>
          </Link>
          <Link
            href="/contact"
            className="px-4 py-1.5 rounded-full text-sm font-semibold text-ardoise-gris hover:bg-white hover:text-quasi-noir transition-all"
          >
            Aide & Contact
          </Link>
        </div>

        {/* Actions à droite */}
        <div className="flex gap-2 sm:gap-2.5 items-center">
          <BoutonNavFavoris />

          {isAdmin && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded-full text-xs sm:text-sm font-bold hover:bg-red-600 hover:text-white transition-all"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          {user ? (
            <>
              <NotificationBell userId={user.id} />
              <Link
                href="/mes-annonces/nouveau"
                className="hidden sm:inline-flex items-center gap-1.5 bg-safran-accent hover:bg-amber-500 text-quasi-noir px-4 py-2.5 rounded-full text-xs sm:text-sm font-black shadow-sm transition-all active:scale-95"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Publier un bien</span>
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 bg-indigo-principal hover:bg-indigo-800 text-white px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md shadow-indigo-principal/20 transition-all active:scale-95"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Mon Espace</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:border-indigo-principal text-quasi-noir hover:text-indigo-principal px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all active:scale-95"
              >
                <UserCheck className="w-4 h-4 text-indigo-principal hidden sm:inline" />
                <span>Connexion</span>
              </Link>
              <Link
                href="/mes-annonces/nouveau"
                className="inline-flex items-center gap-1.5 bg-indigo-principal hover:bg-indigo-800 text-white px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md shadow-indigo-principal/20 transition-all active:scale-95"
              >
                <PlusCircle className="w-4 h-4 text-safran-accent" />
                <span className="hidden sm:inline">Publier gratuit</span>
                <span className="sm:hidden">Publier</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
