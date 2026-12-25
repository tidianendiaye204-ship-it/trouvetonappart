'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Home,
  Wallet,
  ShieldAlert,
  FileClock,
  MessageCircle,
  Menu,
  X,
  Mail,
  BarChart3,
  ExternalLink,
  Gift,
  Shield,
} from 'lucide-react'
import { APP_FREE_MODE } from '@/lib/config/pricing'

const menuGroups = [
  {
    title: 'Pilotage',
    items: [
      { label: 'Vue d\'ensemble', icon: LayoutDashboard, href: '/admin' },
      { label: 'Statistiques', icon: BarChart3, href: '/admin/analytics' },
    ],
  },
  {
    title: 'Gestion & Modération',
    items: [
      { label: 'Propriétaires & Comptes', icon: Users, href: '/admin/utilisateurs' },
      { label: 'Maisons & Annonces', icon: Home, href: '/admin/annonces' },
      { label: 'Signalements', icon: ShieldAlert, href: '/admin/signalements' },
      { label: 'Paiements & Boosts', icon: Wallet, href: '/admin/transactions' },
    ],
  },
  {
    title: 'Support & Système',
    items: [
      { label: 'Demandes Clients', icon: MessageCircle, href: '/admin/contacts' },
      { label: 'Messages reçus', icon: Mail, href: '/admin/messages-site' },
      { label: 'Historique Admin', icon: FileClock, href: '/admin/logs' },
    ],
  },
]

export default function AdminNav() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const isActiveHref = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname?.startsWith(href)

  return (
    <>
      {/* Barre supérieure mobile */}
      <header className="md:hidden flex items-center justify-between bg-quasi-noir text-white px-4 py-3.5 sticky top-0 z-40 border-b border-white/10 shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-principal flex items-center justify-center shadow-sm">
            <Shield className="w-5 h-5 text-safran-accent" />
          </div>
          <div>
            <h2 className="font-display font-black text-base tracking-tight text-white leading-none">
              TrouveTonAppart
            </h2>
            <p className="text-[10px] font-bold text-safran-accent uppercase tracking-widest mt-0.5">
              Administration
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
          aria-label="Ouvrir le menu admin"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Overlay Mobile */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-50"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Desktop & Tiroir Mobile */}
      <aside
        className={`
          fixed md:sticky md:top-0 inset-y-0 left-0 z-50
          w-72 md:w-68 bg-quasi-noir text-white shrink-0 h-screen border-r border-white/10 flex flex-col
          transition-transform duration-300 ease-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Brand */}
        <div className="px-5 py-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-principal flex items-center justify-center shadow-md shadow-indigo-principal/40">
              <Shield className="w-5 h-5 text-safran-accent" />
            </div>
            <div>
              <h2 className="font-display font-black text-lg tracking-tight text-white leading-none">
                TrouveTonAppart
              </h2>
              <p className="text-[10px] font-black text-safran-accent uppercase tracking-widest mt-1">
                Back-Office Admin
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="md:hidden p-2 bg-white/10 rounded-xl"
            aria-label="Fermer le menu admin"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Badge mode gratuit */}
        {APP_FREE_MODE && (
          <div className="mx-4 mt-4 flex items-center gap-2.5 bg-emeraude/15 border border-emeraude/30 rounded-2xl px-3.5 py-2.5">
            <Gift className="w-4 h-4 text-emeraude shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-black text-emerald-300 leading-tight">Mode Gratuit Actif</p>
              <p className="text-[10px] text-emerald-200/80 truncate">Tout est ouvert à tous</p>
            </div>
          </div>
        )}

        {/* Navigation groupée */}
        <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-5" aria-label="Navigation admin">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-3">
                {group.title}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isActive = isActiveHref(item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all text-sm font-bold relative ${
                        isActive
                          ? 'bg-indigo-principal text-white shadow-md shadow-indigo-principal/30'
                          : 'text-slate-300 hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <span className="w-1 h-5 bg-safran-accent rounded-full absolute left-1" />
                      )}
                      <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-safran-accent' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Liens rapides en bas */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/dashboard"
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-bold text-white transition-colors"
          >
            <span>Espace Propriétaire</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>
          <Link
            href="/"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <span>← Retour au site public</span>
          </Link>
        </div>
      </aside>
    </>
  )
}
