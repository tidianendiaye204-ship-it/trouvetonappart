'use client'

import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import CarteAnnonce from './CarteAnnonce'
import { Bien } from '@/types'
import BoutonAlerte from './BoutonAlerte'
import { Map, List, SearchX } from 'lucide-react'

// Chargement dynamique de la carte pour éviter SSR
const CarteBiens = dynamic(() => import('./CarteBiens'), { ssr: false })

type Props = {
  biens: Bien[]
}

export default function RechercheClient({ biens }: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [mobileView, setMobileView] = useState<'liste' | 'carte'>('liste')

  const handleMouseEnter = useCallback((id: string) => setHoveredId(id), [])
  const handleMouseLeave = useCallback(() => setHoveredId(null), [])

  return (
    <div className="flex flex-col lg:flex-row flex-1 lg:min-h-0 relative">
      {/* ── BASCULE MOBILE (Liste / Carte) ── */}
      <div className="lg:hidden flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200/80">
        <span className="text-xs font-black text-quasi-noir">
          {biens.length} annonce{biens.length > 1 ? 's' : ''} trouvée{biens.length > 1 ? 's' : ''}
        </span>
        <div className="inline-flex bg-sable-fond p-1 rounded-xl border border-slate-200/80">
          <button
            type="button"
            onClick={() => setMobileView('liste')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
              mobileView === 'liste'
                ? 'bg-indigo-principal text-white shadow-2xs'
                : 'text-ardoise-gris hover:text-quasi-noir'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Liste
          </button>
          <button
            type="button"
            onClick={() => setMobileView('carte')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
              mobileView === 'carte'
                ? 'bg-indigo-principal text-white shadow-2xs'
                : 'text-ardoise-gris hover:text-quasi-noir'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            Carte GPS
          </button>
        </div>
      </div>

      {/* ── Colonne liste ── */}
      <div
        className={`w-full lg:w-7/12 xl:w-1/2 flex flex-col flex-1 lg:overflow-y-auto lg:border-r border-slate-200/80 ${
          mobileView === 'carte' ? 'hidden lg:flex' : 'flex'
        }`}
      >
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          <div className="hidden lg:flex items-center justify-between gap-4 mb-5">
            <div>
              <h1 className="font-display text-xl font-black text-quasi-noir">
                Maisons, Appartements & Terrains au Sénégal
              </h1>
              <p className="text-xs text-ardoise-gris mt-0.5">
                Survolez une annonce pour voir sa position exacte sur la carte
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-black text-indigo-principal bg-indigo-50 border border-indigo-100 px-3.5 py-1.5 rounded-full shrink-0">
                {biens.length} annonce{biens.length > 1 ? 's' : ''}
              </span>
              <BoutonAlerte />
            </div>
          </div>

          {biens.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white rounded-3xl border border-slate-200/80 my-4">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-principal rounded-2xl flex items-center justify-center mb-4">
                <SearchX className="w-8 h-8" />
              </div>
              <p className="font-display font-black text-lg text-quasi-noir mb-1">
                Aucune annonce ne correspond à ces critères
              </p>
              <p className="text-sm text-ardoise-gris max-w-sm">
                Essayez d&apos;élargir votre budget ou de choisir une autre ville du Sénégal.
              </p>
              <a
                href="/recherche"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-principal text-white text-sm font-bold hover:bg-indigo-800 transition-colors shadow-sm"
              >
                Afficher toutes les annonces
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-12">
              {biens.map((bien) => (
                <div
                  key={bien.id}
                  onMouseEnter={() => handleMouseEnter(bien.id)}
                  onMouseLeave={handleMouseLeave}
                  className={`rounded-3xl transition-all duration-200 ${
                    hoveredId === bien.id
                      ? 'ring-2 ring-indigo-principal ring-offset-2 scale-[1.01]'
                      : ''
                  }`}
                >
                  <CarteAnnonce bien={bien} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Colonne carte ── */}
      <div
        className={`w-full lg:w-5/12 xl:w-1/2 h-[calc(100vh-14rem)] lg:h-full shrink-0 ${
          mobileView === 'liste' ? 'hidden lg:block' : 'block'
        }`}
      >
        <CarteBiens biens={biens} hoveredBienId={hoveredId} />
      </div>
    </div>
  )
}
