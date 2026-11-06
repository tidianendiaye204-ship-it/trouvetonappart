'use client'
 
import { useEffect } from 'react'
import Link from 'next/link'
import { AlertTriangle, Home, RefreshCcw } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // On pourrait logger l'erreur vers Sentry ou autre
    console.error('Erreur attrapée par le boundary:', error)
  }, [error])
 
  return (
    <div className="min-h-screen bg-sable-fond flex flex-col items-center justify-center p-4">
      <div className="bg-white p-10 rounded-4xl shadow-xl border border-ardoise-gris/10 max-w-md w-full text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-10 h-10" />
        </div>
        
        <h2 className="text-3xl font-black text-quasi-noir mb-3 font-display">Aïe, un imprévu !</h2>
        <p className="text-ardoise-gris mb-8 leading-relaxed">
          Une erreur inattendue vient de se produire. Notre équipe technique est sur le coup.
        </p>
        
        <div className="flex flex-col gap-3">
            <button
                onClick={() => reset()}
                className="w-full flex items-center justify-center gap-2 bg-quasi-noir text-white py-4 rounded-xl font-bold hover:bg-quasi-noir/90 transition-colors"
            >
                <RefreshCcw className="w-5 h-5" />
                Réessayer
            </button>
            <Link 
                href="/"
                className="w-full flex items-center justify-center gap-2 bg-transparent text-quasi-noir py-4 rounded-xl font-bold hover:bg-sable-fond transition-colors border-2 border-quasi-noir"
            >
                <Home className="w-5 h-5" />
                Retour à l'accueil
            </Link>
        </div>
      </div>
    </div>
  )
}
