'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home,
  Building,
  MessageSquare,
  Users,
  FileText,
  Wallet,
  BellRing,
  UserCircle,
  Plus,
  PlusCircle,
  Menu,
  X,
  Gift,
  ExternalLink,
  UserPlus,
} from 'lucide-react'
import { APP_FREE_MODE } from '@/lib/config/pricing'

type NavItem = {
  name: string
  shortName: string
  desc: string
  href: string
  icon: typeof Home
}

const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: 'Principal',
    items: [
      { name: 'Accueil', shortName: 'Accueil', desc: 'Résumé du jour', href: '/dashboard', icon: Home },
      { name: 'Mes Maisons', shortName: 'Maisons', desc: 'Annonces en ligne', href: '/mes-annonces', icon: Building },
      { name: 'Clients intéressés', shortName: 'Clients', desc: 'Demandes de visite', href: '/demandes', icon: MessageSquare },
    ],
  },
  {
    title: 'Gestion locative',
    items: [
      { name: 'Mes Locataires', shortName: 'Locataires', desc: 'Personnes logées', href: '/locataires', icon: Users },
      { name: 'Contrats', shortName: 'Contrats', desc: 'Accords de location', href: '/baux', icon: FileText },
      { name: 'Loyers & Argent', shortName: 'Loyers', desc: 'Payés & en retard', href: '/finances', icon: Wallet },
    ],
  },
  {
    title: 'Outils & compte',
    items: [
      { name: 'Rappels WhatsApp', shortName: 'Rappels', desc: 'Messages automatiques', href: '/automations', icon: BellRing },
      { name: 'Mon Équipe', shortName: 'Équipe', desc: 'Agence & collaborateurs', href: '/dashboard/equipe', icon: UserPlus },
      { name: 'Mon Profil', shortName: 'Profil', desc: 'Numéro & mot de passe', href: '/profil', icon: UserCircle },
    ],
  },
]

const flatItems = navGroups.flatMap((g) => g.items)

export default function ProprietaireNav() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const isActiveHref = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard'
    if (href === '/dashboard/equipe') return pathname?.startsWith('/dashboard/equipe')
    return pathname === href || pathname?.startsWith(`${href}/`)
  }

  return (
    <>
      {/* OVERLAY MOBILE */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-quasi-noir/55 backdrop-blur-xs z-50 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* SIDEBAR DESKTOP & TIROIR MOBILE */}
      <aside
        className={`
          fixed top-0 md:top-21 bottom-0 left-0 bg-white border-r border-slate-200/80 z-50 w-72 md:w-68
          flex flex-col transition-transform duration-300 ease-out shadow-2xl md:shadow-none
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Header tiroir mobile */}
        <div className="flex justify-between items-center px-5 py-4 border-b border-slate-100 md:hidden">
          <div>
            <p className="font-display text-base font-black text-quasi-noir">Espace Propriétaire</p>
            <p className="text-xs text-ardoise-gris">Gérez vos biens simplement</p>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-2 bg-sable-fond rounded-xl hover:bg-slate-200/70 transition-colors"
            aria-label="Fermer le menu"
          >
            <X className="w-5 h-5 text-quasi-noir" />
          </button>
        </div>

        {/* Contenu scrollable */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
          {/* Bouton principal */}
          <Link
            href="/mes-annonces/nouveau"
            className="w-full flex items-center justify-center gap-2 bg-indigo-principal hover:bg-indigo-800 text-white font-black py-3.5 px-4 rounded-2xl shadow-md shadow-indigo-principal/20 transition-all active:scale-[0.98] text-sm"
          >
            <PlusCircle className="w-5 h-5 text-safran-accent shrink-0" />
            <span>Publier une maison</span>
          </Link>

          {/* Badge mode gratuit */}
          {APP_FREE_MODE && (
            <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200/80 rounded-2xl px-3.5 py-2.5">
              <div className="w-7 h-7 rounded-lg bg-emeraude text-white flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-black text-emerald-900 leading-tight">100 % Gratuit</p>
                <p className="text-[10px] text-emerald-700 truncate">Biens &amp; outils illimités</p>
              </div>
            </div>
          )}

          {/* Groupes de navigation */}
          <nav className="space-y-5" aria-label="Menu propriétaire">
            {navGroups.map((group) => (
              <div key={group.title}>
                <p className="text-[10px] font-black text-ardoise-gris uppercase tracking-widest mb-2 px-3">
                  {group.title}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const active = isActiveHref(item.href)
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`group flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all relative ${
                          active
                            ? 'bg-indigo-principal/8 text-indigo-principal ring-1 ring-indigo-principal/15'
                            : 'text-quasi-noir hover:bg-sable-fond'
                        }`}
                      >
                        {active && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-principal rounded-r-full" />
                        )}
                        <div
                          className={`p-2 rounded-xl shrink-0 transition-colors ${
                            active
                              ? 'bg-indigo-principal text-white shadow-sm shadow-indigo-principal/25'
                              : 'bg-sable-fond text-ardoise-gris group-hover:text-indigo-principal group-hover:bg-white'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm leading-tight truncate ${
                              active ? 'font-black text-indigo-principal' : 'font-bold text-quasi-noir'
                            }`}
                          >
                            {item.name}
                          </p>
                          <p className="text-[11px] text-ardoise-gris truncate mt-0.5">{item.desc}</p>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Footer sidebar */}
        <div className="p-4 border-t border-slate-100 bg-sable-fond/60">
          <Link
            href="/recherche"
            className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200/80 text-xs font-bold text-quasi-noir hover:text-indigo-principal hover:border-indigo-principal/30 transition-all"
          >
            <span>Voir le site public</span>
            <ExternalLink className="w-3.5 h-3.5 text-ardoise-gris" />
          </Link>
        </div>
      </aside>

      {/* BARRE INFÉRIEURE MOBILE (5 slots ergonomiques avec bouton central +) */}
      <nav
        aria-label="Navigation mobile propriétaire"
        className={`md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 z-40 px-2 pt-2 pb-[calc(env(safe-area-inset-bottom,0px)+8px)] shadow-[0_-6px_28px_rgba(15,23,42,0.08)] transition-transform duration-300 ${
          isOpen ? 'translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          {[flatItems[0], flatItems[1]].map((item) => {
            const active = isActiveHref(item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl transition-all active:scale-95 ${
                  active ? 'text-indigo-principal' : 'text-ardoise-gris'
                }`}
              >
                <div className={`p-1 rounded-xl ${active ? 'bg-indigo-50' : ''}`}>
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 2} />
                </div>
                <span className={`text-[10px] leading-none truncate ${active ? 'font-black' : 'font-semibold'}`}>
                  {item.shortName}
                </span>
              </Link>
            )
          })}

          {/* Bouton central Publier */}
          <Link
            href="/mes-annonces/nouveau"
            className="flex flex-col items-center justify-center -mt-6 group active:scale-95 transition-transform"
            aria-label="Publier une maison"
          >
            <div className="w-13 h-13 rounded-2xl bg-indigo-principal text-white shadow-lg shadow-indigo-principal/35 ring-4 ring-white flex items-center justify-center">
              <Plus className="w-6 h-6 text-safran-accent" strokeWidth={3} />
            </div>
            <span className="text-[10px] font-black text-indigo-principal mt-1 leading-none">
              Publier
            </span>
          </Link>

          <Link
            href="/finances"
            className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl transition-all active:scale-95 ${
              isActiveHref('/finances') ? 'text-indigo-principal' : 'text-ardoise-gris'
            }`}
          >
            <div className={`p-1 rounded-xl ${isActiveHref('/finances') ? 'bg-indigo-50' : ''}`}>
              <Wallet className="w-5 h-5" strokeWidth={isActiveHref('/finances') ? 2.5 : 2} />
            </div>
            <span
              className={`text-[10px] leading-none truncate ${
                isActiveHref('/finances') ? 'font-black' : 'font-semibold'
              }`}
            >
              Loyers
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="flex flex-col items-center justify-center gap-1 py-1 rounded-xl text-quasi-noir active:scale-95 transition-all"
          >
            <div className="p-1 rounded-xl bg-sable-fond">
              <Menu className="w-5 h-5 text-indigo-principal" />
            </div>
            <span className="text-[10px] font-bold leading-none">Menu</span>
          </button>
        </div>
      </nav>
    </>
  )
}
