import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import BoutonNavFavoris from './BoutonNavFavoris'
import NotificationBell from './NotificationBell'
import NavbarAccountMenu from './NavbarAccountMenu'
import { Plus } from 'lucide-react'

export default async function Navbar() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let isAdmin = false
  let nomUtilisateur: string | null = null
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, nom')
      .eq('id', user.id)
      .single()
    isAdmin = profile?.role === 'admin'
    nomUtilisateur = profile?.nom || null
  }

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/95 backdrop-blur-xl border-b border-slate-200/75 shadow-[0_1px_16px_-4px_rgba(15,23,42,0.05)]">
      {/* Fine ligne signature en haut */}
      <div className="h-0.75 w-full bg-linear-to-r from-indigo-principal via-safran-accent to-emeraude" />

      <div className="max-w-7xl mx-auto flex h-18 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* 1. Logo bien lisible et jamais écrasé */}
        <Link href="/" className="flex items-center shrink-0 group">
          <Image
            src="/logo.jpg"
            alt="TrouveTonAppart Sénégal"
            width={185}
            height={42}
            priority
            className="h-9 sm:h-10.5 w-auto object-contain mix-blend-multiply group-hover:scale-[1.02] transition-transform"
          />
        </Link>

        {/* 2. Liens centraux épurés (3 liens courts sur une seule ligne, sans boîte grise lourde) */}
        <div className="hidden md:flex items-center gap-7 lg:gap-9">
          <Link
            href="/recherche"
            className="text-sm font-bold text-quasi-noir hover:text-indigo-principal transition-colors whitespace-nowrap"
          >
            Annonces
          </Link>
          <Link
            href="/tarifs"
            className="text-sm font-bold text-ardoise-gris hover:text-indigo-principal transition-colors whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <span>Offre Gratuite</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emeraude" />
          </Link>
          <Link
            href="/contact"
            className="text-sm font-bold text-ardoise-gris hover:text-indigo-principal transition-colors whitespace-nowrap"
          >
            Contact
          </Link>
        </div>

        {/* 3. Actions à droite minimalistes et sur une seule ligne */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <BoutonNavFavoris />

          {user ? (
            <>
              <NotificationBell userId={user.id} />

              <Link
                href="/mes-annonces/nouveau"
                className="btn-shimmer hidden sm:inline-flex items-center gap-1.5 bg-indigo-principal hover:bg-indigo-800 text-white px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold shadow-sm transition-all active:scale-95 whitespace-nowrap"
              >
                <Plus className="w-4 h-4 text-safran-accent" strokeWidth={2.8} />
                <span>Publier</span>
              </Link>

              <NavbarAccountMenu nom={nomUtilisateur} isAdmin={isAdmin} />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-xs sm:text-sm font-bold text-quasi-noir hover:text-indigo-principal px-3 py-2 rounded-full transition-colors whitespace-nowrap"
              >
                Connexion
              </Link>

              <Link
                href="/mes-annonces/nouveau"
                className="btn-shimmer inline-flex items-center gap-1.5 bg-indigo-principal hover:bg-indigo-800 text-white px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold shadow-sm transition-all active:scale-95 whitespace-nowrap"
              >
                <Plus className="w-4 h-4 text-safran-accent" strokeWidth={2.8} />
                <span>Publier</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
