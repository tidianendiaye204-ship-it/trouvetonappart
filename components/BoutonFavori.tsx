'use client'

import { useFavoris } from '@/hooks/useFavoris'
import { Heart } from 'lucide-react'
import { MouseEvent } from 'react'
import { motion } from 'framer-motion'

export default function BoutonFavori({ bienId }: { bienId: string }) {
  const { isFavori, toggleFavori, isLoaded } = useFavoris()

  if (!isLoaded) return null

  const favori = isFavori(bienId)

  const handleToggle = (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    toggleFavori(bienId)
  }

  return (
    <motion.button
      type="button"
      onClick={handleToggle}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.78 }}
      animate={favori ? { scale: [1, 1.28, 1] } : { scale: 1 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className={`p-2.5 rounded-full backdrop-blur-md transition-colors shadow-md cursor-pointer ${
        favori
          ? 'bg-white text-red-500 ring-2 ring-red-500/20'
          : 'bg-quasi-noir/35 text-white hover:bg-quasi-noir/60'
      }`}
      aria-label={favori ? 'Retirer des favoris' : 'Ajouter aux favoris'}
    >
      <Heart
        className="w-5 h-5"
        fill={favori ? 'currentColor' : 'none'}
        strokeWidth={favori ? 0 : 2.2}
      />
    </motion.button>
  )
}
