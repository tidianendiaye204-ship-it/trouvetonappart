'use client'

import dynamic from 'next/dynamic'
import { Bien } from '@/types'

const CarteBiensMap = dynamic(() => import('./CarteBiensMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-slate-100 rounded-2xl" />,
})

export default function CarteBiens({
  biens,
  hoveredBienId,
  isExpanded,
  onToggleExpand,
}: {
  biens: Bien[]
  hoveredBienId?: string | null
  isExpanded?: boolean
  onToggleExpand?: () => void
}) {
  return (
    <CarteBiensMap
      biens={biens}
      hoveredBienId={hoveredBienId}
      isExpanded={isExpanded}
      onToggleExpand={onToggleExpand}
    />
  )
}
