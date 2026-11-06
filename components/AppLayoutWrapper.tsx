'use client'

import { usePathname } from 'next/navigation'

export default function AppLayoutWrapper({ 
  children,
  navbar,
  footer,
  mobileTabBar
}: { 
  children: React.ReactNode,
  navbar: React.ReactNode,
  footer: React.ReactNode,
  mobileTabBar: React.ReactNode
}) {
  const pathname = usePathname()
  
  // Routes où on ne veut pas afficher le Navbar et le Footer globaux
  const isExcluded = pathname?.startsWith('/admin') || pathname?.startsWith('/portail')

  // Routes pro : le Navbar est affiché, mais le mobileTabBar global est masqué car ils ont leur propre menu mobile.
  const isProRoute = ['/dashboard', '/mes-annonces', '/demandes', '/locataires', '/finances', '/automations', '/profil', '/baux'].some(path => pathname?.startsWith(path))
  const showMobileTabBar = !isExcluded && !isProRoute

  return (
    <>
      {!isExcluded && navbar}
      <main className="flex-1">
        {children}
      </main>
      {!isExcluded && footer}
      {showMobileTabBar && mobileTabBar}
    </>
  )
}
