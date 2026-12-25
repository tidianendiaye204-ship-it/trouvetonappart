'use client'

import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import CarteAnnonce from './CarteAnnonce'
import { Bien } from '@/types'
import BoutonAlerte from './BoutonAlerte'
import { Map, List, SearchX } from 'lucide-react'
import { motion } from 'framer-motion'

// Chargement dynamique de la carte pour éviter SSR
const CarteBiens = dynamic(() => import('./CarteBiens'), { ssr: false })

type Props = {
  biens: Bien[]
}

export default function RechercheClient({ biens }: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [mobileView, setMobileView] = useState<'liste' | 'carte'>('liste')
  const [mapExpanded, setMapExpanded] = useState(false)

  const handleMouseEnter = useCallback((id: string) => setHoveredId(id), [])
  const handleMouseLeave = useCallback(() => setHoveredId(null), [])

  return (
    <div className="flex flex-col lg:flex-row flex-1 lg:min-h-0 relative">
      {/* ── BASCULE MOBILE ANIMÉE (Liste / Carte GPS) ── */}
      <div className="lg:hidden flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200/80">
        <span className="text-xs font-black text-quasi-noir">
          {biens.length} annonce{biens.length > 1 ? 's' : ''} trouvée{biens.length > 1 ? 's' : ''}
        </span>
        <div className="inline-flex bg-sable-fond p-1 rounded-xl border border-slate-200/80 relative">
          {(['liste', 'carte'] as const).map((view) => {
            const active = mobileView === view
            return (
              <button
                key={view}
                type="button"
                onClick={() => setMobileView(view)}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer z-10 ${
                  active ? 'text-white' : 'text-ardoise-gris hover:text-quasi-noir'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-search-view-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-indigo-principal shadow-2xs -z-10"
                  />
                )}
                {view === 'liste' ? (
                  <>
                    <List className="w-3.5 h-3.5" />
                    <span>Liste</span>
                  </>
                ) : (
                  <>
                    <Map className="w-3.5 h-3.5" />
                    <span>Carte GPS</span>
                  </>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Colonne liste (masquée sur desktop si la carte est agrandie en pleine largeur) ── */}
      {!mapExpanded && (
        <div
          className={`w-full lg:w-7/12 xl:w-1/2 flex flex-col flex-1 lg:overflow-y-auto lg:border-r border-slate-200/80 ${
            mobileView === 'carte' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-4 sm:p-5 overflow-y-auto flex-1">
            <div className="hidden lg:flex items-center justify-between gap-4 mb-5">
              <div>
                <h1 className="font-display text-xl font-black text-quasi-noir">
                  Maisons, Appartements &amp; Terrains au Sénégal
                </h1>
                <p className="text-xs text-ardoise-gris mt-0.5">
                  Survolez une annonce pour repérer immédiatement sa position sur la carte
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
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="flex flex-col items-center justify-center py-16 px-4 text-center bg-white rounded-3xl border border-slate-200/80 my-4"
              >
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
                  className="btn-shimmer mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-principal text-white text-sm font-bold hover:bg-indigo-800 transition-colors shadow-sm"
                >
                  Afficher toutes les annonces
                </a>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-12">
                {biens.map((bien, idx) => (
                  <motion.div
                    key={bien.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: Math.min(idx * 0.05, 0.4),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onMouseEnter={() => handleMouseEnter(bien.id)}
                    onMouseLeave={handleMouseLeave}
                    className={`rounded-3xl transition-all duration-200 ${
                      hoveredId === bien.id
                        ? 'ring-2 ring-indigo-principal ring-offset-2 scale-[1.01]'
                        : ''
                    }`}
                  >
                    <CarteAnnonce bien={bien} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Colonne carte (extensible en pleine largeur) ── */}
      <div
        className={`w-full ${
          mapExpanded ? 'lg:w-full' : 'lg:w-5/12 xl:w-1/2'
        } h-[calc(100vh-13rem)] min-h-115 lg:h-auto lg:self-stretch shrink-0 relative transition-all duration-300 ${
          mobileView === 'liste' ? 'hidden lg:block' : 'block'
        }`}
      >
        <div className="lg:absolute lg:inset-0 h-full w-full">
          <CarteBiens
            biens={biens}
            hoveredBienId={hoveredId}
            isExpanded={mapExpanded}
            onToggleExpand={() => setMapExpanded((v) => !v)}
          />
        </div>
      </div>
    </div>
  )
}
