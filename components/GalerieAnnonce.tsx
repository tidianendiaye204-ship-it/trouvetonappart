'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Home, ChevronLeft, ChevronRight, X, Images, Maximize2 } from 'lucide-react'

type PhotoItem = {
  url: string
  ordre: number
}

export default function GalerieAnnonce({
  images,
  titre,
}: {
  images: PhotoItem[]
  titre: string
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const closeLightbox = useCallback(() => setLightboxIndex(null), [])

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || images.length === 0) return null
      return (prev - 1 + images.length) % images.length
    })
  }, [images.length])

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => {
      if (prev === null || images.length === 0) return null
      return (prev + 1) % images.length
    })
  }, [images.length])

  useEffect(() => {
    if (lightboxIndex === null) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowLeft') showPrev()
      if (e.key === 'ArrowRight') showNext()
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [lightboxIndex, closeLightbox, showPrev, showNext])

  if (!images || images.length === 0) {
    return (
      <div className="mb-10 rounded-3xl overflow-hidden shadow-md border-4 border-white bg-linear-to-br from-indigo-50/60 to-slate-100 h-75 sm:h-105 flex flex-col items-center justify-center text-ardoise-gris/60">
        <Home className="w-16 h-16 mb-3 text-indigo-principal/30" />
        <span className="font-bold text-base">Pas de photo disponible pour ce bien</span>
      </div>
    )
  }

  return (
    <>
      {/* Grille Bento Photo Principale */}
      <div className="relative mb-5 rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-white grid grid-cols-1 md:grid-cols-12 gap-2 h-75 sm:h-105 md:h-125 group">
        {/* Photo 1 (principale) */}
        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          className={`relative h-full w-full text-left cursor-pointer ${
            images.length === 1 ? 'md:col-span-12' : 'md:col-span-8'
          } overflow-hidden group/main`}
          aria-label="Agrandir la photo principale"
        >
          <Image
            src={images[0].url}
            alt={titre}
            fill
            priority
            className="object-cover group-hover/main:scale-105 transition-transform duration-700 ease-out"
          />
          <div className="absolute inset-0 bg-linear-to-t from-quasi-noir/40 via-transparent to-transparent opacity-60 group-hover/main:opacity-40 transition-opacity" />
        </button>

        {/* Photos 2 & 3 sur Desktop */}
        {images.length > 1 && (
          <div className="hidden md:grid md:col-span-4 grid-rows-2 gap-2 h-full">
            {images[1] ? (
              <button
                type="button"
                onClick={() => setLightboxIndex(1)}
                className="relative h-full w-full overflow-hidden cursor-pointer group/sub1"
                aria-label="Voir la photo 2"
              >
                <Image
                  src={images[1].url}
                  alt={`${titre} - 2`}
                  fill
                  className="object-cover group-hover/sub1:scale-106 transition-transform duration-700 ease-out"
                />
              </button>
            ) : (
              <div className="bg-sable-fond h-full w-full" />
            )}

            {images[2] ? (
              <button
                type="button"
                onClick={() => setLightboxIndex(2)}
                className="relative h-full w-full overflow-hidden cursor-pointer group/sub2"
                aria-label="Voir la photo 3"
              >
                <Image
                  src={images[2].url}
                  alt={`${titre} - 3`}
                  fill
                  className="object-cover group-hover/sub2:scale-106 transition-transform duration-700 ease-out"
                />
                {images.length > 3 && (
                  <div className="absolute inset-0 bg-quasi-noir/60 group-hover/sub2:bg-quasi-noir/50 transition-colors flex flex-col items-center justify-center text-white">
                    <span className="font-display font-black text-2xl">+{images.length - 3}</span>
                    <span className="text-xs font-bold uppercase tracking-wider">Voir toutes les photos</span>
                  </div>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="bg-sable-fond hover:bg-indigo-50 transition-colors h-full w-full flex flex-col items-center justify-center text-xs font-black text-indigo-principal cursor-pointer gap-1"
              >
                <Maximize2 className="w-5 h-5" />
                Plein écran ({images.length} photos)
              </button>
            )}
          </div>
        )}

        {/* Bouton flottant "Voir les X photos" */}
        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-2 glass px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black text-quasi-noir hover:bg-white shadow-lg transition-all active:scale-95 cursor-pointer"
        >
          <Images className="w-4 h-4 text-indigo-principal" />
          <span>
            Voir {images.length > 1 ? `les ${images.length} photos` : 'en plein écran'}
          </span>
        </button>
      </div>

      {/* Bandeau de miniatures interactives */}
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-4 mb-6">
          {images.map((img, index) => (
            <motion.button
              key={img.url + index}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setLightboxIndex(index)}
              className="relative w-24 h-18 sm:w-28 sm:h-20 rounded-2xl overflow-hidden shrink-0 border-2 border-white shadow-sm hover:border-indigo-principal transition-colors cursor-pointer"
              title={`Ouvrir la photo ${index + 1}`}
            >
              <Image src={img.url} alt={`Miniature ${index + 1}`} fill className="object-cover" />
            </motion.button>
          ))}
        </div>
      )}

      {/* MODALE PLEIN ÉCRAN (LIGHTBOX HAUTE CLASSE) */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-100 bg-quasi-noir/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 select-none"
            onClick={closeLightbox}
          >
            {/* Barre supérieure Lightbox */}
            <div
              className="flex items-center justify-between text-white max-w-6xl w-full mx-auto z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0 pr-4">
                <p className="font-display font-black text-sm sm:text-base truncate">{titre}</p>
                <p className="text-xs text-slate-400 font-bold">
                  Photo {lightboxIndex + 1} sur {images.length}
                </p>
              </div>
              <button
                type="button"
                onClick={closeLightbox}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label="Fermer la galerie"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Image centrale animée */}
            <div
              className="relative flex-1 flex items-center justify-center my-4 max-w-6xl w-full mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={showPrev}
                  className="absolute left-1 sm:left-4 z-20 p-3 rounded-full bg-white/12 hover:bg-white/25 text-white backdrop-blur-md transition-all active:scale-90 cursor-pointer"
                  aria-label="Photo précédente"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              <AnimatePresence mode="wait">
                <motion.div
                  key={lightboxIndex}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full h-[62vh] sm:h-[72vh] rounded-2xl overflow-hidden"
                >
                  <Image
                    src={images[lightboxIndex].url}
                    alt={`${titre} - photo ${lightboxIndex + 1}`}
                    fill
                    className="object-contain"
                    sizes="100vw"
                    priority
                  />
                </motion.div>
              </AnimatePresence>

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={showNext}
                  className="absolute right-1 sm:right-4 z-20 p-3 rounded-full bg-white/12 hover:bg-white/25 text-white backdrop-blur-md transition-all active:scale-90 cursor-pointer"
                  aria-label="Photo suivante"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            {/* Miniatures en bas de la Lightbox */}
            {images.length > 1 && (
              <div
                className="flex items-center justify-center gap-2 overflow-x-auto py-2 max-w-4xl mx-auto w-full"
                onClick={(e) => e.stopPropagation()}
              >
                {images.map((img, idx) => (
                  <button
                    key={img.url + idx}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className={`relative w-16 h-12 sm:w-20 sm:h-14 rounded-xl overflow-hidden shrink-0 transition-all cursor-pointer ${
                      idx === lightboxIndex
                        ? 'ring-2 ring-safran-accent scale-105 opacity-100'
                        : 'opacity-45 hover:opacity-80'
                    }`}
                  >
                    <Image src={img.url} alt={`Aperçu ${idx + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
