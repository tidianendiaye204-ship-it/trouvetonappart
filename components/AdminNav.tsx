'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, Home, Wallet, ShieldAlert, FileClock, MessageCircle, Menu, X, Mail } from 'lucide-react'

const menuItems = [
  { label: 'Vue d\'ensemble', icon: LayoutDashboard, href: '/admin' },
  { label: 'Propriétaires & Comptes', icon: Users, href: '/admin/utilisateurs' },
  { label: 'Maisons & Annonces', icon: Home, href: '/admin/annonces' },
  { label: 'Paiements & Boosts', icon: Wallet, href: '/admin/transactions' },
  { label: 'Signalements', icon: ShieldAlert, href: '/admin/signalements' },
  { label: 'Demandes Clients', icon: MessageCircle, href: '/admin/contacts' },
  { label: 'Messages reçus', icon: Mail, href: '/admin/messages-site' },
  { label: 'Historique Admin', icon: FileClock, href: '/admin/logs' },
]

export default function AdminNav() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between bg-quasi-noir text-white p-4 sticky top-0 z-40">
        <div>
          <h2 className="font-display font-black text-xl tracking-tight text-white mb-0">
            TrouveTonAppart
          </h2>
          <p className="text-[10px] font-bold text-safran-accent uppercase tracking-widest">
            Back-Office
          </p>
        </div>
        <button onClick={() => setIsOpen(true)} className="p-2 bg-white/10 rounded-lg">
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-50"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-50
        w-64 bg-quasi-noir text-white shrink-0 min-h-screen border-r border-ardoise-gris/10 p-6 flex flex-col
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="flex justify-between items-center mb-10 md:hidden">
          <div>
            <h2 className="font-display font-black text-xl tracking-tight text-white mb-0">
              TrouveTonAppart
            </h2>
            <p className="text-[10px] font-bold text-safran-accent uppercase tracking-widest">
              Back-Office
            </p>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 bg-white/10 rounded-lg">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="mb-10 hidden md:block">
          <h2 className="font-display font-black text-2xl tracking-tight text-white mb-1">
            TrouveTonAppart
          </h2>
          <p className="text-xs font-bold text-safran-accent uppercase tracking-widest">
            Back-Office
          </p>
        </div>

        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link 
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium
                  ${isActive ? 'bg-indigo-principal text-white' : 'hover:bg-white/10 text-ardoise-gris hover:text-white'}
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-ardoise-gris'}`} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="mt-8 pt-8 border-t border-white/10">
          <Link href="/" className="text-xs text-ardoise-gris hover:text-white transition-colors flex items-center gap-2">
            ← Retour au site
          </Link>
        </div>
      </aside>
    </>
  )
}
