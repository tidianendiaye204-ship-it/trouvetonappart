import Link from 'next/link'
import { MapPin, Search } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-sable-fond flex flex-col items-center justify-center p-4">
      <div className="bg-white p-10 rounded-4xl shadow-xl border border-ardoise-gris/10 max-w-lg w-full text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-40 h-40 bg-indigo-principal/5 rounded-full blur-[50px] -translate-y-1/2 -translate-x-1/2 pointer-events-none" />
        
        <div className="w-24 h-24 bg-sable-fond text-quasi-noir rounded-full flex items-center justify-center mx-auto mb-6 relative">
            <MapPin className="w-10 h-10 absolute -top-2 -right-2 text-indigo-principal" />
            <span className="text-4xl font-black font-display opacity-20">404</span>
        </div>
        
        <h2 className="text-4xl font-black text-quasi-noir mb-4 font-display">Adresse Introuvable</h2>
        <p className="text-ardoise-gris mb-8 text-lg leading-relaxed">
          Cette page ou cette annonce n'existe plus. Elle a peut-être été louée, vendue ou retirée par son propriétaire.
        </p>
        
        <Link 
            href="/recherche"
            className="inline-flex items-center justify-center gap-2 bg-indigo-principal text-white px-8 py-4 rounded-xl font-bold hover:brightness-110 transition-all shadow-md active:scale-95"
        >
            <Search className="w-5 h-5" />
            Chercher un autre bien
        </Link>
      </div>
    </div>
  )
}
