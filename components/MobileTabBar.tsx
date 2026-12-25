'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, Heart, Building, Plus } from 'lucide-react'

export default function MobileTabBar() {
  const pathname = usePathname()

  const leftItems = [
    { name: 'Accueil', path: '/', icon: Home },
    { name: 'Chercher', path: '/recherche', icon: Search },
  ]

  const rightItems = [
    { name: 'Favoris', path: '/favoris', icon: Heart },
    { name: 'Espace Pro', path: '/dashboard', icon: Building },
  ]

  const isActivePath = (path: string) =>
    path === '/' ? pathname === '/' : pathname?.startsWith(path)

  return (
    <nav
      aria-label="Navigation mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 z-50 px-2 pt-2 pb-[calc(env(safe-area-inset-bottom,0px)+8px)] shadow-[0_-6px_28px_rgba(15,23,42,0.08)]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto">
        {leftItems.map((item) => {
          const isActive = isActivePath(item.path)
          const Icon = item.icon
          return (
            <Link
              key={item.name}
              href={item.path}
              className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl transition-all active:scale-95 ${
                isActive ? 'text-indigo-principal' : 'text-ardoise-gris hover:text-quasi-noir'
              }`}
            >
              <div className={`p-1 rounded-xl transition-colors ${isActive ? 'bg-indigo-50' : ''}`}>
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-[10px] leading-none ${isActive ? 'font-black' : 'font-semibold'}`}>
                {item.name}
              </span>
            </Link>
          )
        })}

        {/* Bouton central Publier */}
        <Link
          href="/mes-annonces/nouveau"
          className="flex flex-col items-center justify-center -mt-6 group active:scale-95 transition-transform"
          aria-label="Publier une annonce gratuitement"
        >
          <div className="w-13 h-13 rounded-2xl bg-indigo-principal text-white shadow-lg shadow-indigo-principal/35 ring-4 ring-white flex items-center justify-center group-hover:bg-indigo-800 transition-colors">
            <Plus className="w-6 h-6 text-safran-accent" strokeWidth={3} />
          </div>
          <span className="text-[10px] font-black text-indigo-principal mt-1 leading-none">
            Publier
          </span>
        </Link>

        {rightItems.map((item) => {
          const isActive = isActivePath(item.path)
          const Icon = item.icon
          return (
            <Link
              key={item.name}
              href={item.path}
              className={`flex flex-col items-center justify-center gap-1 py-1 rounded-xl transition-all active:scale-95 ${
                isActive ? 'text-indigo-principal' : 'text-ardoise-gris hover:text-quasi-noir'
              }`}
            >
              <div className={`p-1 rounded-xl transition-colors ${isActive ? 'bg-indigo-50' : ''}`}>
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.5 : 2}
                  fill={isActive && item.name === 'Favoris' ? 'currentColor' : 'none'}
                />
              </div>
              <span className={`text-[10px] leading-none ${isActive ? 'font-black' : 'font-semibold'}`}>
                {item.name}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
