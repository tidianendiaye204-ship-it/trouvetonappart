'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Building, MessageSquare, Users, FileText, Wallet, BellRing, UserCircle, PlusCircle, Menu, X } from 'lucide-react'

const navItems = [
  { name: 'Accueil', desc: 'Résumé du jour', href: '/dashboard', icon: Home },
  { name: 'Mes Maisons', desc: 'Mes annonces en ligne', href: '/mes-annonces', icon: Building },
  { name: 'Clients intéressés', desc: 'Demandes de visite', href: '/demandes', icon: MessageSquare },
  { name: 'Mes Locataires', desc: 'Personnes logées', href: '/locataires', icon: Users },
  { name: 'Contrats', desc: 'Accords de location', href: '/baux', icon: FileText },
  { name: 'Loyers & Argent', desc: 'Payés et en retard', href: '/finances', icon: Wallet },
  { name: 'Rappels WhatsApp', desc: 'Messages automatiques', href: '/automations', icon: BellRing },
  { name: 'Mon Profil', desc: 'Mon compte & numéro', href: '/profil', icon: UserCircle },
]

export default function ProprietaireNav() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const mobileBottomItems = [
    navItems[0], // Accueil
    navItems[1], // Mes Maisons
    navItems[5], // Loyers & Argent
  ]

  return (
    <>
      {/* OVERLAY MOBILE */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* DESKTOP & MOBILE SIDEBAR */}
      <div className={`
        fixed top-0 md:top-20 bottom-0 left-0 bg-white border-r border-ardoise-gris/15 z-50 w-72 md:w-64 pt-5
        transition-transform duration-300 ease-in-out overflow-y-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="flex justify-between items-center px-4 mb-4 md:hidden mt-2">
          <div>
            <p className="text-sm font-black text-quasi-noir">Menu Propriétaire</p>
            <p className="text-xs text-ardoise-gris">Choisissez une rubrique</p>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 bg-sable-fond rounded-xl hover:bg-ardoise-gris/10 transition-colors">
            <X className="w-5 h-5 text-quasi-noir" />
          </button>
        </div>

        <div className="px-4 pb-8">
          {/* Gros bouton d'action principal toujours visible */}
          <Link
            href="/mes-annonces/nouveau"
            className="w-full flex items-center justify-center gap-2 bg-indigo-principal hover:bg-indigo-600 text-white font-bold py-3 px-4 rounded-2xl shadow-md transition-all mb-5 text-sm"
          >
            <PlusCircle className="w-5 h-5 shrink-0" />
            <span>Publier une maison</span>
          </Link>

          <p className="hidden md:block text-[11px] font-bold text-ardoise-gris uppercase tracking-wider mb-2.5 px-2">
            Gérer facilement
          </p>
          
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href))
              const Icon = item.icon
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all ${
                    isActive 
                      ? 'bg-indigo-50 text-indigo-principal ring-1 ring-indigo-principal/20' 
                      : 'text-quasi-noir hover:bg-sable-fond'
                  }`}
                >
                  <div className={`p-2 rounded-xl shrink-0 ${
                    isActive ? 'bg-indigo-principal text-white' : 'bg-sable-fond text-ardoise-gris'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className={`text-sm leading-tight truncate ${isActive ? 'font-black text-indigo-principal' : 'font-bold text-quasi-noir'}`}>
                      {item.name}
                    </p>
                    <p className="text-[11px] text-ardoise-gris truncate mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                </Link>
              )
            })}
          </nav>
        </div>
      </div>

      {/* MOBILE BOTTOM NAV (4 gros boutons simples en bas du téléphone) */}
      <div className={`md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-ardoise-gris/15 z-30 px-2 py-1.5 flex justify-around safe-area-pb shadow-[0_-4px_20px_rgba(0,0,0,0.06)] transition-transform duration-300 ${isOpen ? 'translate-y-full' : 'translate-y-0'}`}>
        {mobileBottomItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href))
          const Icon = item.icon
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex-1 flex flex-col items-center justify-center h-14 rounded-xl ${
                isActive ? 'text-indigo-principal bg-indigo-50/60' : 'text-ardoise-gris hover:bg-sable-fond'
              }`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-[11px] font-bold truncate w-full text-center px-1">{item.name}</span>
            </Link>
          )
        })}
        
        {/* BOUTON MENU COMPLET */}
        <button 
          onClick={() => setIsOpen(true)}
          className="flex-1 flex flex-col items-center justify-center h-14 rounded-xl text-quasi-noir hover:bg-sable-fond"
        >
          <Menu className="w-5 h-5 mb-1 text-indigo-principal" />
          <span className="text-[11px] font-bold truncate w-full text-center">Tout voir</span>
        </button>
      </div>
    </>
  )
}
