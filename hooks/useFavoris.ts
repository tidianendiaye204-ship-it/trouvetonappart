'use client'

import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'trouveappart_favoris'

function readStoredFavoris(): string[] {
  if (typeof window === 'undefined') return []
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return []
  try {
    const parsed = JSON.parse(stored)
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch (e) {
    console.error('Failed to parse favoris from local storage', e)
    return []
  }
}

export function useFavoris() {
  const [favoris, setFavoris] = useState<string[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    setFavoris(readStoredFavoris())
    setIsLoaded(true)

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setFavoris(readStoredFavoris())
      }
    }

    const handleCustomEvent = () => {
      setFavoris(readStoredFavoris())
    }

    window.addEventListener('storage', handleStorage)
    window.addEventListener('favoris-updated', handleCustomEvent)

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('favoris-updated', handleCustomEvent)
    }
  }, [])

  const toggleFavori = useCallback((bienId: string) => {
    const current = readStoredFavoris()
    const exists = current.includes(bienId)
    const next = exists ? current.filter((id) => id !== bienId) : [...current, bienId]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setFavoris(next)
    queueMicrotask(() => {
      window.dispatchEvent(new Event('favoris-updated'))
    })
  }, [])

  const clearInvalidFavoris = useCallback((validIds: string[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(validIds))
    setFavoris(validIds)
    queueMicrotask(() => {
      window.dispatchEvent(new Event('favoris-updated'))
    })
  }, [])

  const isFavori = useCallback((bienId: string) => favoris.includes(bienId), [favoris])

  return { favoris, toggleFavori, clearInvalidFavoris, isFavori, isLoaded }
}
