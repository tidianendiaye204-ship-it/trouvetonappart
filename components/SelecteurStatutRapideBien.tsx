'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { changerStatutRapideBien } from '@/app/actions/proprietaires'
import type { StatutBien, Transaction } from '@/types'

export default function SelecteurStatutRapideBien({
  bienId,
  statutInitial,
  transaction,
}: {
  bienId: string
  statutInitial: StatutBien
  transaction: Transaction
}) {
  const [statut, setStatut] = useState<StatutBien>(statutInitial)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const statutFinalOccupe: StatutBien = transaction === 'vente' ? 'vendu' : 'loue'
  const labelOccupe = transaction === 'vente' ? 'Déjà Vendu' : 'Déjà Loué'

  const options: { value: StatutBien; label: string; activeClass: string; dotClass: string }[] = [
    {
      value: 'disponible',
      label: 'Disponible',
      activeClass: 'bg-emeraude text-white border-emeraude shadow-2xs',
      dotClass: 'bg-emeraude',
    },
    {
      value: 'reserve',
      label: 'Réservé',
      activeClass: 'bg-safran-accent text-quasi-noir border-safran-accent shadow-2xs',
      dotClass: 'bg-safran-accent',
    },
    {
      value: statutFinalOccupe,
      label: labelOccupe,
      activeClass: 'bg-indigo-principal text-white border-indigo-principal shadow-2xs',
      dotClass: 'bg-indigo-principal',
    },
  ]

  const handleSelect = (nouveau: StatutBien) => {
    if (nouveau === statut) return
    const precedent = statut
    setStatut(nouveau)

    startTransition(async () => {
      const res = await changerStatutRapideBien(bienId, nouveau)
      if (!res.success) {
        setStatut(precedent)
        alert(res.error || 'Impossible de modifier le statut.')
      } else {
        router.refresh()
      }
    })
  }

  return (
    <div className="mb-3.5 bg-sable-fond/80 p-2 rounded-2xl border border-slate-200/80">
      <p className="text-[10px] font-black uppercase tracking-wider text-ardoise-gris px-1 mb-1.5">
        État rapide en 1 clic
      </p>
      <div className="grid grid-cols-3 gap-1">
        {options.map((opt) => {
          const isActive = statut === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              disabled={isPending}
              onClick={() => handleSelect(opt.value)}
              className={`py-1.5 px-2 rounded-xl text-[11px] font-black border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                isActive
                  ? opt.activeClass
                  : 'bg-white text-quasi-noir border-slate-200/80 hover:border-indigo-principal/40'
              } ${isPending ? 'opacity-75' : ''}`}
            >
              {!isActive && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${opt.dotClass}`} />}
              <span className="truncate">{opt.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
