'use client'

import { useMemo, useState } from 'react'
import { LayoutGrid, Map as MapIcon } from 'lucide-react'
import type { Bien } from '@/types'
import CarteAnnonce from './CarteAnnonce'
import CarteBiens from './CarteBiens'

type FiltreVitrine = 'tous' | 'disponible' | 'location' | 'vente'

export default function VitrineClientView({ biens }: { biens: Bien[] }) {
  const [filtre, setFiltre] = useState<FiltreVitrine>('tous')
  const [vue, setVue] = useState<'grille' | 'carte'>('grille')

  const biensFiltres = useMemo(() => {
    switch (filtre) {
      case 'disponible':
        return biens.filter((b) => b.statut === 'disponible')
      case 'location':
        return biens.filter((b) => b.transaction === 'location')
      case 'vente':
        return biens.filter((b) => b.transaction === 'vente')
      default:
        return biens
    }
  }, [biens, filtre])

  const onglets: { id: FiltreVitrine; label: string; count: number }[] = [
    { id: 'tous', label: 'Tous les biens', count: biens.length },
    {
      id: 'disponible',
      label: 'Disponibles',
      count: biens.filter((b) => b.statut === 'disponible').length,
    },
    {
      id: 'location',
      label: 'À Louer',
      count: biens.filter((b) => b.transaction === 'location').length,
    },
    {
      id: 'vente',
      label: 'À Vendre',
      count: biens.filter((b) => b.transaction === 'vente').length,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Barre de filtres + Bascule Grille / Carte GPS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {onglets.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setFiltre(o.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all cursor-pointer ${
                filtre === o.id
                  ? 'bg-indigo-principal text-white shadow-2xs'
                  : 'bg-sable-fond text-quasi-noir hover:bg-slate-200/70'
              }`}
            >
              {o.label} ({o.count})
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-xl bg-sable-fond p-1 border border-slate-200/80 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setVue('grille')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer ${
              vue === 'grille' ? 'bg-white text-quasi-noir shadow-2xs' : 'text-ardoise-gris'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Grille photos
          </button>
          <button
            type="button"
            onClick={() => setVue('carte')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer ${
              vue === 'carte' ? 'bg-white text-quasi-noir shadow-2xs' : 'text-ardoise-gris'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            Carte GPS
          </button>
        </div>
      </div>

      {biensFiltres.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-slate-200 text-ardoise-gris text-sm font-medium">
          Aucune annonce ne correspond à ce filtre dans cette vitrine.
        </div>
      ) : vue === 'carte' ? (
        <div className="h-130 sm:h-150 w-full rounded-3xl overflow-hidden border border-slate-200/90 shadow-lg bg-slate-100">
          <CarteBiens biens={biensFiltres} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {biensFiltres.map((bien) => (
            <CarteAnnonce key={bien.id} bien={bien} />
          ))}
        </div>
      )}
    </div>
  )
}
