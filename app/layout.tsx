import './globals.css'
import type { Metadata, Viewport } from 'next'

import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import FooterWrapper from '@/components/FooterWrapper'
import MobileTabBar from '@/components/MobileTabBar'
import AppLayoutWrapper from '@/components/AppLayoutWrapper'

export const viewport: Viewport = {
  themeColor: '#1E299B',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://trouvetonappart.com'),
  title: {
    template: '%s | TrouveTonAppart.com',
    default: 'Trouve Ton Appartement - N°1 de l\'Immobilier au Sénégal',
  },
  description: 'Trouvez facilement un appartement ou une maison au Sénégal. Location, vente, immobilier premium sans frais cachés.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Trouve Appart',
  },
  openGraph: {
    type: 'website',
    locale: 'fr_SN',
    url: '/',
    title: 'Trouve Ton Appartement - N°1 de l\'Immobilier au Sénégal',
    description: 'La meilleure plateforme pour louer, acheter ou vendre votre bien immobilier au Sénégal (Dakar, Thiès, Saly...). Zéro frais d\'agence cachés.',
    siteName: 'TrouveTonAppart.com',
  },
  keywords: ['Immobilier Sénégal', 'Location Appartement Dakar', 'Vente Villa Saly', 'Acheter Terrain Thiès', 'Agence Immobilière', 'TrouveTonAppart'],
  alternates: {
    canonical: '/',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <head>
        <link rel="icon" href="/icons/icon-32x32.png" type="image/png" sizes="32x32" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Trouve Appart" />
        {/* Script critique : capture beforeinstallprompt AVANT React + enregistre le SW */}
        <script dangerouslySetInnerHTML={{ __html: `
          // Capturer l'événement install avant que React hydrate
          window.__pwaInstallPrompt = null;
          window.addEventListener('beforeinstallprompt', function(e) {
            e.preventDefault();
            window.__pwaInstallPrompt = e;
            // Déclencher un événement custom pour notifier React
            window.dispatchEvent(new Event('pwa-installable'));
          });
          // Enregistrer le service worker immédiatement
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js').catch(function(){});
          }
        `}} />
      </head>
      <body className="flex flex-col min-h-screen font-body bg-sable-fond text-quasi-noir pb-20 md:pb-0 overflow-x-hidden selection:bg-indigo-principal/15 selection:text-indigo-principal">
        <AppLayoutWrapper
          navbar={<Navbar />}
          footer={
            <FooterWrapper>
              <Footer />
            </FooterWrapper>
          }
          mobileTabBar={<MobileTabBar />}
        >
          {children}
        </AppLayoutWrapper>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": "https://trouvetonappart.com/#website",
                  "url": "https://trouvetonappart.com/",
                  "name": "TrouveTonAppart.com",
                  "description": "Trouvez facilement un appartement ou une maison au Sénégal",
                  "potentialAction": [{
                    "@type": "SearchAction",
                    "target": {
                      "@type": "EntryPoint",
                      "urlTemplate": "https://trouvetonappart.com/recherche?q={search_term_string}"
                    },
                    "query-input": "required name=search_term_string"
                  }]
                },
                {
                  "@type": "Organization",
                  "@id": "https://trouvetonappart.com/#organization",
                  "name": "TrouveTonAppart.com",
                  "url": "https://trouvetonappart.com/",
                  "logo": "https://trouvetonappart.com/icon.svg",
                  "contactPoint": {
                    "@type": "ContactPoint",
                    "telephone": "+221770362616",
                    "contactType": "customer service",
                    "areaServed": "SN",
                    "availableLanguage": "French"
                  }
                }
              ]
            })
          }}
        />
      </body>
    </html>
  )
}
