'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Building,
  Wallet,
  UserCircle,
  Shield,
  LogOut,
  ChevronDown,
  PlusCircle,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function NavbarAccountMenu({
  nom,
  isAdmin,
}: {
  nom?: string | null
  isAdmin?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const supabase = createClient()

  const firstName = nom?.trim().split(' ')[0] || 'Mon Espace'
  const initial = (nom?.trim().charAt(0) || 'P').toUpperCase()

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const handleLogout = async () => {
    setOpen(false)
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-sable-fond hover:bg-slate-100 border border-slate-200/90 text-quasi-noir transition-all cursor-pointer whitespace-nowrap"
        aria-expanded={open}
      >
        <span className="w-7 h-7 rounded-full bg-indigo-principal text-white text-xs font-black flex items-center justify-center shrink-0">
          {initial}
        </span>
        <span className="text-xs sm:text-sm font-bold max-w-28 truncate">{firstName}</span>
        {isAdmin && (
          <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" title="Compte Administrateur" />
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 text-ardoise-gris transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 mt-2.5 w-60 bg-white rounded-2xl shadow-2xl border border-slate-200/80 py-2 z-50 overflow-hidden"
          >
            <div className="px-4 py-2.5 border-b border-slate-100">
              <p className="text-xs font-black text-quasi-noir truncate">
                {nom || 'Espace Propriétaire'}
              </p>
              <p className="text-[11px] text-emeraude font-bold">✓ Accès 100 % Gratuit</p>
            </div>

            <div className="py-1.5 px-1.5 space-y-0.5">
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-black text-red-600 bg-red-50/70 hover:bg-red-100 transition-colors"
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>Administration (Back-Office)</span>
                </Link>
              )}

              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-quasi-noir hover:bg-sable-fond hover:text-indigo-principal transition-colors"
              >
                <LayoutDashboard className="w-4 h-4 text-indigo-principal shrink-0" />
                <span>Tableau de bord</span>
              </Link>

              <Link
                href="/mes-annonces/nouveau"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-quasi-noir hover:bg-sable-fond hover:text-indigo-principal transition-colors sm:hidden"
              >
                <PlusCircle className="w-4 h-4 text-safran-accent shrink-0" />
                <span>Publier un bien</span>
              </Link>

              <Link
                href="/mes-annonces"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-quasi-noir hover:bg-sable-fond hover:text-indigo-principal transition-colors"
              >
                <Building className="w-4 h-4 text-ardoise-gris shrink-0" />
                <span>Mes Maisons &amp; Annonces</span>
              </Link>

              <Link
                href="/finances"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-quasi-noir hover:bg-sable-fond hover:text-indigo-principal transition-colors"
              >
                <Wallet className="w-4 h-4 text-emeraude shrink-0" />
                <span>Loyers &amp; Quittances</span>
              </Link>

              <Link
                href="/profil"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-quasi-noir hover:bg-sable-fond hover:text-indigo-principal transition-colors"
              >
                <UserCircle className="w-4 h-4 text-ardoise-gris shrink-0" />
                <span>Mon Profil</span>
              </Link>
            </div>

            <div className="pt-1.5 mt-1 px-1.5 border-t border-slate-100">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Se déconnecter</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
