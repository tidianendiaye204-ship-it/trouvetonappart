'use client'

import { useState } from 'react'
import { MapPin, Search, Home, KeyRound } from 'lucide-react'
import Link from 'next/link'

const QUARTIERS_RAPIDES = [
  'Dakar',
  'Keur Massar',
  'Parcelles Assainies',
  'Pikine',
  'Thiès',
  'Saly / Mbour',
]

export default function HomeSearchBar() {
  const [transaction, setTransaction] = useState<'location' | 'vente' | ''>('location')
  const [type, setType] = useState('')
  const [ville, setVille] = useState('')

  return (
    <div className="w-full max-w-2xl">
      {/* Onglets Louer / Acheter */}
      <div className="inline-flex bg-white/90 backdrop-blur-md p-1.5 rounded-t-2xl border border-b-0 border-slate-200/80 shadow-xs gap-1">
        <button
          type="button"
          onClick={() => setTransaction('location')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
            transaction === 'location'
              ? 'bg-indigo-principal text-white shadow-sm'
              : 'text-ardoise-gris hover:text-quasi-noir'
          }`}
        >
          <Home className="w-4 h-4" />
          À Louer (Location)
        </button>
        <button
          type="button"
          onClick={() => setTransaction('vente')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
            transaction === 'vente'
              ? 'bg-indigo-principal text-white shadow-sm'
              : 'text-ardoise-gris hover:text-quasi-noir'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          À Acheter (Vente)
        </button>
        <button
          type="button"
          onClick={() => setTransaction('')}
          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            transaction === ''
              ? 'bg-quasi-noir text-white shadow-sm'
              : 'text-ardoise-gris hover:text-quasi-noir'
          }`}
        >
          Tout
        </button>
      </div>

      {/* Formulaire de recherche principal */}
      <form
        action="/recherche"
        method="get"
        className="w-full bg-white p-2.5 sm:p-3 rounded-b-3xl rounded-tr-3xl shadow-2xl shadow-indigo-principal/10 border border-slate-200/90 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
      >
        {transaction && <input type="hidden" name="transaction" value={transaction} />}

        {/* Choix du type de bien */}
        <div className="flex items-center bg-sable-fond rounded-2xl px-3.5 py-2.5 sm:py-3 border border-slate-200/60 sm:w-52 shrink-0">
          <select
            name="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full bg-transparent text-quasi-noir font-bold text-sm outline-none cursor-pointer"
          >
            <option value="">Tous les types</option>
            <option value="appartement">Appartement / Chambre</option>
            <option value="maison">Maison / Villa</option>
            <option value="terrain">Terrain</option>
          </select>
        </div>

        {/* Saisie Ville / Quartier */}
        <div className="flex-1 flex items-center bg-sable-fond rounded-2xl px-3.5 py-2.5 sm:py-3 border border-slate-200/60 focus-within:border-indigo-principal focus-within:bg-white transition-all">
          <MapPin className="w-5 h-5 text-safran-accent shrink-0 mr-2.5" />
          <input
            type="text"
            name="ville"
            placeholder="Quartier ou ville (ex: Keur Massar, Dakar, Thiès...)"
            className="w-full bg-transparent border-none outline-none focus:ring-0 text-quasi-noir placeholder-ardoise-gris/70 font-semibold text-sm sm:text-base"
            value={ville}
            onChange={(e) => setVille(e.target.value)}
          />
        </div>

        {/* Bouton Chercher */}
        <button
          type="submit"
          className="bg-indigo-principal hover:bg-indigo-800 text-white px-6 py-3.5 rounded-2xl font-black flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-principal/25 cursor-pointer shrink-0 text-sm sm:text-base active:scale-95"
        >
          <Search className="w-5 h-5 text-safran-accent" />
          <span>Chercher</span>
        </button>
      </form>

      {/* Raccourcis de quartiers populaires */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-bold text-ardoise-gris mr-1">Populaires :</span>
        {QUARTIERS_RAPIDES.map((q) => (
          <Link
            key={q}
            href={`/recherche?ville=${encodeURIComponent(q.split(' / ')[0])}`}
            className="text-xs font-bold text-quasi-noir/80 hover:text-indigo-principal bg-white/80 hover:bg-white px-3 py-1 rounded-full border border-slate-200/80 shadow-2xs transition-all"
          >
            {q}
          </Link>
        ))}
      </div>
    </div>
  )
}
