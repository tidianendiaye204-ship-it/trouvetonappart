'use client'

import { useState } from 'react'
import { MapPin, Search, Home, KeyRound, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'

const QUARTIERS_RAPIDES = [
  'Dakar',
  'Keur Massar',
  'Parcelles Assainies',
  'Almadies / Yoff',
  'Thiès',
  'Saly / Mbour',
]

const TABS: { id: 'location' | 'vente' | ''; label: string; icon?: typeof Home }[] = [
  { id: 'location', label: 'À Louer', icon: Home },
  { id: 'vente', label: 'À Acheter', icon: KeyRound },
  { id: '', label: 'Tout voir', icon: Sparkles },
]

export default function HomeSearchBar() {
  const [transaction, setTransaction] = useState<'location' | 'vente' | ''>('location')
  const [type, setType] = useState('')
  const [ville, setVille] = useState('')

  return (
    <div className="w-full max-w-2xl">
      {/* Onglets Louer / Acheter avec pilule coulissante Framer Motion */}
      <div className="inline-flex bg-white/95 backdrop-blur-xl p-1.5 rounded-t-2xl border border-b-0 border-slate-200/80 shadow-xs gap-1 relative">
        {TABS.map((tab) => {
          const isActive = transaction === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => setTransaction(tab.id)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-colors cursor-pointer z-10 ${
                isActive ? 'text-white' : 'text-ardoise-gris hover:text-quasi-noir'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="home-search-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-indigo-principal shadow-md shadow-indigo-principal/25 -z-10"
                />
              )}
              {Icon && (
                <Icon className={`w-4 h-4 ${isActive ? 'text-safran-accent' : 'text-ardoise-gris'}`} />
              )}
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Formulaire de recherche principal */}
      <motion.form
        action="/recherche"
        method="get"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="w-full bg-white/95 backdrop-blur-xl p-2.5 sm:p-3 rounded-b-3xl rounded-tr-3xl shadow-2xl shadow-indigo-principal/12 border border-slate-200/90 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
      >
        {transaction && <input type="hidden" name="transaction" value={transaction} />}

        {/* Choix du type de bien */}
        <div className="flex items-center bg-sable-fond hover:bg-slate-100/80 transition-colors rounded-2xl px-3.5 py-2.5 sm:py-3 border border-slate-200/60 sm:w-52 shrink-0">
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
        <div className="flex-1 flex items-center bg-sable-fond rounded-2xl px-3.5 py-2.5 sm:py-3 border border-slate-200/60 focus-within:border-indigo-principal focus-within:bg-white focus-within:shadow-sm transition-all">
          <MapPin className="w-5 h-5 text-safran-accent shrink-0 mr-2.5" />
          <input
            type="text"
            name="ville"
            placeholder="Quartier ou ville (Keur Massar, Dakar, Thiès...)"
            className="w-full bg-transparent border-none outline-none focus:ring-0 text-quasi-noir placeholder-ardoise-gris/70 font-semibold text-sm sm:text-base"
            value={ville}
            onChange={(e) => setVille(e.target.value)}
          />
        </div>

        {/* Bouton Chercher avec Shimmer */}
        <motion.button
          type="submit"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          className="btn-shimmer bg-indigo-principal hover:bg-indigo-800 text-white px-6 py-3.5 rounded-2xl font-black flex items-center justify-center gap-2 transition-colors shadow-lg shadow-indigo-principal/25 cursor-pointer shrink-0 text-sm sm:text-base"
        >
          <Search className="w-5 h-5 text-safran-accent" />
          <span>Chercher</span>
        </motion.button>
      </motion.form>

      {/* Raccourcis de quartiers populaires animés */}
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-bold text-ardoise-gris mr-1">Accès rapide :</span>
        {QUARTIERS_RAPIDES.map((q) => (
          <Link
            key={q}
            href={`/recherche?ville=${encodeURIComponent(q.split(' / ')[0])}`}
            className="text-xs font-bold text-quasi-noir/85 hover:text-white bg-white/90 hover:bg-indigo-principal px-3 py-1.5 rounded-full border border-slate-200/80 hover:border-indigo-principal shadow-2xs hover:-translate-y-0.5 transition-all duration-200"
          >
            {q}
          </Link>
        ))}
      </div>
    </div>
  )
}
