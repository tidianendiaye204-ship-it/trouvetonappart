'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Compass, MapPin } from 'lucide-react'
import type { Bien } from '@/types'
import CarteBiens from './CarteBiens'

type FiltreCarte = 'tous' | 'location' | 'vente' | 'dakar' | 'banlieue' | 'regions'

const FILTRES_RAPIDES: { id: FiltreCarte; label: string }[] = [
  { id: 'tous', label: 'Tous les biens' },
  { id: 'location', label: 'À Louer' },
  { id: 'vente', label: 'À Vendre' },
  { id: 'dakar', label: 'Dakar' },
  { id: 'banlieue', label: 'Keur Massar & Rufisque' },
  { id: 'regions', label: 'Thiès, Saly & Régions' },
]

function normaliser(str?: string | null): string {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export default function HomeCarteSection({ biens }: { biens: Bien[] }) {
  const [filtre, setFiltre] = useState<FiltreCarte>('tous')

  const biensFiltres = useMemo(() => {
    if (filtre === 'tous') return biens
    if (filtre === 'location') return biens.filter((b) => b.transaction === 'location')
    if (filtre === 'vente') return biens.filter((b) => b.transaction === 'vente')

    return biens.filter((b) => {
      const zone = normaliser(`${b.ville || ''} ${b.quartier || ''} ${b.adresse || ''}`)
      if (filtre === 'dakar') {
        return (
          (zone.includes('dakar') ||
            zone.includes('almadies') ||
            zone.includes('sacre') ||
            zone.includes('mermoz') ||
            zone.includes('yoff') ||
            zone.includes('plateau') ||
            zone.includes('parcelles')) &&
          !zone.includes('keur massar')
        )
      }
      if (filtre === 'banlieue') {
        return (
          zone.includes('keur massar') ||
          zone.includes('pikine') ||
          zone.includes('guediawaye') ||
          zone.includes('rufisque') ||
          zone.includes('diamniadio') ||
          zone.includes('jaxaay')
        )
      }
      if (filtre === 'regions') {
        return (
          zone.includes('thies') ||
          zone.includes('saly') ||
          zone.includes('mbour') ||
          zone.includes('saint-louis') ||
          zone.includes('touba') ||
          zone.includes('kaolack') ||
          zone.includes('ziguinchor')
        )
      }
      return true
    })
  }, [biens, filtre])

  const biensAffichables = biensFiltres.length > 0 ? biensFiltres : biens

  return (
    <section
      id="carte-interactive"
      className="py-16 sm:py-20 bg-white border-t border-slate-200/80 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* En-tête de la section Carte */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-principal font-black px-3.5 py-1 rounded-full text-xs uppercase tracking-wider mb-2.5">
              <Compass className="w-3.5 h-3.5" /> Carte GPS en direct • Mobile &amp; Ordinateur
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-black text-quasi-noir">
              Repérez les annonces directement sur la carte
            </h2>
            <p className="text-ardoise-gris text-sm sm:text-base mt-1 max-w-2xl">
              Appuyez sur une photo ou un prix en FCFA sur le plan, utilisez <strong>Autour de moi</strong> ou faites défiler les biens horizontalement en bas de la carte.
            </p>
          </div>

          <Link
            href="/recherche"
            className="inline-flex items-center gap-2 bg-indigo-principal hover:bg-indigo-800 text-white font-black px-5 py-3 rounded-2xl text-xs sm:text-sm transition-all shadow-sm w-fit shrink-0"
          >
            Ouvrir la recherche plein écran <ArrowRight className="w-4 h-4 text-safran-accent" />
          </Link>
        </div>

        {/* Filtres rapides tactiles (défilables horizontalement sur mobile) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-4">
          {FILTRES_RAPIDES.map((f) => {
            const active = filtre === f.id
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFiltre(f.id)}
                className={`px-4 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all cursor-pointer border ${
                  active
                    ? 'bg-quasi-noir text-white border-quasi-noir shadow-xs'
                    : 'bg-sable-fond text-quasi-noir border-slate-200/80 hover:border-indigo-principal/40'
                }`}
              >
                {f.label}
              </button>
            )
          })}
        </div>

        {biensFiltres.length === 0 && (
          <p className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 mb-3 inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            Aucun bien trouvé dans ce filtre précis pour le moment — affichage de l&apos;ensemble des annonces disponibles.
          </p>
        )}

        {/* Conteneur Carte GPS adapté aux écrans mobiles et ordinateurs */}
        <div className="h-125 sm:h-140 lg:h-155 w-full rounded-3xl overflow-hidden border border-slate-200/90 shadow-xl bg-slate-100">
          <CarteBiens biens={biensAffichables} />
        </div>
      </div>
    </section>
  )
}
