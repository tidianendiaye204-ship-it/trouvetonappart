'use client'

import { useMemo, useEffect, useState, useRef, useCallback } from 'react'
import Image from 'next/image'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Maximize2,
  Minimize2,
  RotateCcw,
  MapPin,
  LocateFixed,
  Loader2,
} from 'lucide-react'

import { Bien } from '@/types'
import BoutonFavori from './BoutonFavori'
import { getFallbackImageForType } from '@/lib/data/demoBiens'

// Couleurs design system TrouveTonAppart
const INDIGO = '#1E299B'
const SAFRAN = '#F5A623'
const QUASI_NOIR = '#0F172A'
const BLANC = '#FFFFFF'
const WA_GREEN = '#25D366'

/**
 * Expose l'instance Leaflet au composant parent + gère le redimensionnement automatique
 */
function MapInstanceBridge({ onMapReady }: { onMapReady: (map: L.Map) => void }) {
  const map = useMap()

  useEffect(() => {
    onMapReady(map)
    const container = map.getContainer()
    const timer = setTimeout(() => map.invalidateSize(), 120)

    const observer = new ResizeObserver(() => {
      map.invalidateSize()
    })
    observer.observe(container)

    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [map, onMapReady])

  return null
}

/**
 * Ajustement automatique initial de la vue (fitBounds) sur tous les biens affichés
 */
function MapBoundsFitter({ biens }: { biens: Bien[] }) {
  const map = useMap()
  const prevSignatureRef = useRef<string>('')

  useEffect(() => {
    const avecCoords = biens.filter(
      (b) => typeof b.latitude === 'number' && typeof b.longitude === 'number'
    )
    if (avecCoords.length === 0) return

    const signature = avecCoords.map((b) => `${b.id}:${b.latitude}:${b.longitude}`).join('|')
    if (signature === prevSignatureRef.current) return
    prevSignatureRef.current = signature

    const timer = setTimeout(() => {
      map.invalidateSize()
      if (avecCoords.length === 1) {
        map.setView([avecCoords[0].latitude!, avecCoords[0].longitude!], 14, { animate: true })
      } else {
        const bounds = L.latLngBounds(
          avecCoords.map((b) => [b.latitude!, b.longitude!] as [number, number])
        )
        map.fitBounds(bounds, { padding: [55, 55], maxZoom: 14, animate: true })
      }
    }, 80)

    return () => clearTimeout(timer)
  }, [biens, map])

  return null
}

const escapeHtml = (text: string) => {
  if (!text) return ''
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

/**
 * Marqueur photo rond + pilule prix en FCFA directement visible sur le Plan
 */
const createPhotoIcon = (bien: Bien, isHighlighted: boolean) => {
  const estSponsorise = bien.sponsorise_jusqu_a
    ? new Date(bien.sponsorise_jusqu_a) > new Date()
    : false
  const prixFormate = `${bien.prix.toLocaleString('fr-FR')} F`
  const suffixe = bien.transaction === 'location' ? '/mois' : ''
  const imgUrl = escapeHtml(bien.image_principale || getFallbackImageForType(bien.type))

  const ringColor = isHighlighted ? SAFRAN : estSponsorise ? SAFRAN : BLANC
  const pillBg = isHighlighted ? QUASI_NOIR : estSponsorise ? SAFRAN : INDIGO
  const pillColor = isHighlighted ? BLANC : estSponsorise ? QUASI_NOIR : BLANC
  const scale = isHighlighted ? 'scale(1.16)' : 'scale(1)'

  const html = `
    <div style="width:128px;height:86px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;transform:${scale};transition:transform 0.22s cubic-bezier(0.22,1,0.36,1);filter:drop-shadow(0 6px 14px rgba(15,23,42,0.28));cursor:pointer;">
      <div class="map-marker-photo" style="width:52px;height:52px;border-radius:50%;padding:2.5px;background:${ringColor};box-shadow:0 4px 12px rgba(0,0,0,0.22);">
        <img src="${imgUrl}" alt="bien" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;background:#e2e8f0;" />
      </div>
      <div style="margin-top:-6px;background:${pillBg};color:${pillColor};font-size:10.5px;font-weight:900;padding:3px 9px;border-radius:999px;border:2px solid ${BLANC};box-shadow:0 3px 8px rgba(0,0,0,0.2);white-space:nowrap;line-height:1.25;">
        ${prixFormate}${suffixe ? `<span style="font-weight:700;opacity:0.82;font-size:8.5px;">${suffixe}</span>` : ''}
      </div>
      <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${pillBg};margin-top:-1px;"></div>
    </div>
  `

  return L.divIcon({
    className: 'bg-transparent border-0',
    html,
    iconSize: [128, 86],
    iconAnchor: [64, 86],
  })
}

const createUserLocationIcon = () =>
  L.divIcon({
    className: 'bg-transparent border-0',
    html: `
      <div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;position:relative;">
        <div style="position:absolute;inset:0;border-radius:999px;background:rgba(30,41,155,0.22);animation:ping 1.8s cubic-bezier(0,0,0.2,1) infinite;"></div>
        <div style="width:14px;height:14px;border-radius:999px;background:${INDIGO};border:3px solid ${BLANC};box-shadow:0 2px 8px rgba(15,23,42,0.35);position:relative;z-index:2;"></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  })

function calcDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

type PopupState = { bien: Bien; latlng: L.LatLng } | null

function ManualPopup({ state, onClose }: { state: PopupState; onClose: () => void }) {
  const map = useMap()
  const popupRef = useRef<L.Popup | null>(null)

  useEffect(() => {
    if (!state) {
      popupRef.current?.remove()
      return
    }

    const container = document.createElement('div')
    container.style.width = '265px'
    container.innerHTML = buildPopupHTML(state.bien)

    const popup = L.popup({
      closeButton: true,
      offset: [0, -76],
      maxWidth: 285,
      className: 'leaflet-popup-annonce',
    })
      .setLatLng(state.latlng)
      .setContent(container)
      .openOn(map)

    const favContainer = container.querySelector('#popup-favori-container')
    let root: any = null
    if (favContainer) {
      import('react-dom/client').then(({ createRoot }) => {
        root = createRoot(favContainer)
        root.render(<BoutonFavori bienId={state.bien.id} />)
      })
    }

    popup.on('remove', () => {
      if (root) root.unmount()
      onClose()
    })
    popupRef.current = popup

    return () => {
      popup.remove()
    }
  }, [state, map, onClose])

  return null
}

function buildPopupHTML(bien: Bien): string {
  const prixLabel = bien.transaction === 'location' ? 'Loyer mensuel' : 'Prix de vente'
  const transLabel = bien.transaction === 'location' ? 'À Louer' : 'À Vendre'
  const mois = bien.transaction === 'location' ? ' /mois' : ''
  const localisation = [bien.quartier, bien.ville].filter(Boolean).join(', ')
  const imgSrc = escapeHtml(bien.image_principale || getFallbackImageForType(bien.type))

  const imgSection = `
    <div style="position:relative;height:145px;overflow:hidden;background:#F1F5F9;">
      <img src="${imgSrc}" alt="${escapeHtml(bien.titre)}" style="width:100%;height:100%;object-fit:cover;display:block;" />
      <div style="position:absolute;top:8px;left:8px;display:flex;gap:4px;flex-wrap:wrap;">
        <span style="background:${INDIGO};color:${BLANC};padding:3px 9px;border-radius:999px;font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.05em;">${transLabel}</span>
        ${
          bien.est_exemple
            ? `<span style="background:rgba(255,255,255,0.92);color:${INDIGO};padding:3px 8px;border-radius:999px;font-size:10px;font-weight:800;">Exemple</span>`
            : ''
        }
      </div>
      <div id="popup-favori-container" style="position:absolute;top:8px;right:8px;z-index:1000;"></div>
    </div>`

  const locSection = localisation
    ? `<p style="font-size:11.5px;color:#64748B;margin-bottom:8px;font-weight:600;">${escapeHtml(localisation)}</p>`
    : ''

  const telBtn = bien.telephone
    ? `<a href="tel:${escapeHtml(bien.telephone)}" style="flex:1;display:flex;align-items:center;justify-content:center;gap:5px;background:#EEF2FF;color:${INDIGO};border-radius:12px;padding:7px 4px;font-size:11px;font-weight:800;text-decoration:none;">
         Appeler
       </a>`
    : ''

  const waBtn = bien.whatsapp
    ? `<a href="https://wa.me/${(bien.whatsapp || '').replace(/\D/g, '')}" target="_blank" rel="noopener noreferrer" style="flex:1;display:flex;align-items:center;justify-content:center;gap:5px;background:${WA_GREEN};color:${BLANC};border-radius:12px;padding:7px 4px;font-size:11px;font-weight:800;text-decoration:none;">
         WhatsApp
       </a>`
    : ''

  const contactRow =
    telBtn || waBtn
      ? `<div style="display:flex;gap:6px;margin-bottom:8px;">${telBtn}${waBtn}</div>`
      : ''

  return `
    <div style="width:265px;border-radius:16px;overflow:hidden;background:${BLANC};font-family:inherit;">
      ${imgSection}
      <div style="padding:12px 14px 14px;">
        <p style="font-weight:800;font-size:14px;color:${QUASI_NOIR};margin-bottom:3px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escapeHtml(bien.titre)}</p>
        ${locSection}
        <div style="margin-bottom:10px;">
          <p style="font-size:9.5px;color:#64748B;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:1px;">${prixLabel}</p>
          <p style="font-size:18px;font-weight:900;color:${INDIGO};line-height:1.1;">
            ${bien.prix.toLocaleString('fr-FR')} <span style="font-size:12px;font-weight:800;color:${QUASI_NOIR};">FCFA</span><span style="font-size:11px;font-weight:600;color:#64748B;">${mois}</span>
          </p>
        </div>
        ${contactRow}
        <a href="/annonce/${escapeHtml(bien.id)}" style="display:block;text-align:center;text-decoration:none;background:${INDIGO};color:${BLANC};border-radius:12px;padding:9px 12px;font-size:12px;font-weight:800;">
          Voir les photos &amp; détails →
        </a>
      </div>
    </div>
  `
}

const CENTRE_DEFAUT: [number, number] = [14.7167, -17.45]

export default function CarteBiensMap({
  biens,
  hoveredBienId,
  isExpanded = false,
  onToggleExpand,
}: {
  biens: Bien[]
  hoveredBienId?: string | null
  isExpanded?: boolean
  onToggleExpand?: () => void
}) {
  const [mounted, setMounted] = useState(false)
  const [popupState, setPopupState] = useState<PopupState>(null)
  const [mapType, setMapType] = useState<'plan' | 'satellite'>('plan')
  const [activeBienId, setActiveBienId] = useState<string | null>(null)
  const [horizontalPos, setHorizontalPos] = useState<number>(50)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null)
  const [locating, setLocating] = useState(false)
  const [geoNotice, setGeoNotice] = useState<string | null>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const stripRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const biensAvecCoords = useMemo(
    () =>
      biens.filter(
        (b) => typeof b.latitude === 'number' && typeof b.longitude === 'number'
      ),
    [biens]
  )

  const biensBandeau = useMemo(() => {
    if (!userLocation) return biensAvecCoords
    return [...biensAvecCoords].sort((a, b) => {
      const da = calcDistanceKm(userLocation[0], userLocation[1], a.latitude!, a.longitude!)
      const db = calcDistanceKm(userLocation[0], userLocation[1], b.latitude!, b.longitude!)
      return da - db
    })
  }, [biensAvecCoords, userLocation])

  // Bornes Ouest-Est (longitude min et max) pour le curseur de défilement horizontal de la carte
  const lngRange = useMemo(() => {
    if (biensAvecCoords.length < 2) {
      return { minLng: -17.53, maxLng: -16.92 }
    }
    const lngs = biensAvecCoords.map((b) => b.longitude!)
    const min = Math.min(...lngs) - 0.03
    const max = Math.max(...lngs) + 0.03
    return { minLng: min, maxLng: max }
  }, [biensAvecCoords])

  const handleMapReady = useCallback((map: L.Map) => {
    mapInstanceRef.current = map
  }, [])

  // Déplacement directionnel sur la carte quand on a zoomé (agrandi)
  const panMap = (dx: number, dy: number) => {
    const map = mapInstanceRef.current
    if (!map) return
    map.panBy([dx, dy], { animate: true, duration: 0.35 })
  }

  // Curseur horizontal pour balayer la carte de l'Ouest (Dakar/Almadies) vers l'Est (Keur Massar/Diamniadio/Thiès/Saly)
  const handleHorizontalPanSlider = (val: number) => {
    setHorizontalPos(val)
    const map = mapInstanceRef.current
    if (!map) return
    const targetLng = lngRange.minLng + ((lngRange.maxLng - lngRange.minLng) * val) / 100
    const center = map.getCenter()
    map.panTo([center.lat, targetLng], { animate: true, duration: 0.3 })
  }

  // Recentrer sur l'ensemble des biens
  const resetFullView = () => {
    const map = mapInstanceRef.current
    if (!map || biensAvecCoords.length === 0) return
    setPopupState(null)
    setActiveBienId(null)
    setGeoNotice(null)
    setHorizontalPos(50)
    if (biensAvecCoords.length === 1) {
      map.setView([biensAvecCoords[0].latitude!, biensAvecCoords[0].longitude!], 14, { animate: true })
    } else {
      const bounds = L.latLngBounds(
        biensAvecCoords.map((b) => [b.latitude!, b.longitude!] as [number, number])
      )
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 14, animate: true })
    }
  }

  // Géolocalisation GPS en 1 clic ("Autour de moi")
  const handleLocateMe = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoNotice('La géolocalisation GPS n’est pas disponible sur cet appareil.')
      return
    }
    setLocating(true)
    setGeoNotice(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude]
        setUserLocation(coords)
        const map = mapInstanceRef.current

        // Vérifier la distance au bien le plus proche
        let minKm = Infinity
        let closestBien: Bien | null = null
        for (const b of biensAvecCoords) {
          const d = calcDistanceKm(coords[0], coords[1], b.latitude!, b.longitude!)
          if (d < minKm) {
            minKm = d
            closestBien = b
          }
        }

        if (map) {
          if (minKm <= 250) {
            map.flyTo(coords, 13, { duration: 0.85 })
            if (closestBien) {
              setGeoNotice(
                `Position trouvée — bien le plus proche à ${minKm.toFixed(1).replace('.', ',')} km`
              )
            }
          } else {
            map.flyTo(coords, 12, { duration: 0.85 })
            setGeoNotice(
              'Position hors du Sénégal détectée — cliquez sur Vue globale pour revoir les biens.'
            )
          }
        }
      },
      () => {
        setLocating(false)
        setGeoNotice('Autorisez la localisation dans votre navigateur pour voir les biens autour de vous.')
      },
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  // Aller directement sur un bien depuis le bandeau horizontal
  const focusBienOnMap = (bien: Bien) => {
    const map = mapInstanceRef.current
    if (!map || typeof bien.latitude !== 'number' || typeof bien.longitude !== 'number') return
    setActiveBienId(bien.id)
    const targetZoom = Math.max(map.getZoom(), 14)
    map.flyTo([bien.latitude, bien.longitude], targetZoom, { duration: 0.65 })
    setPopupState({ bien, latlng: L.latLng(bien.latitude, bien.longitude) })
  }

  const scrollStrip = (dir: 'left' | 'right') => {
    if (!stripRef.current) return
    stripRef.current.scrollBy({ left: dir === 'left' ? -260 : 260, behavior: 'smooth' })
  }

  const centreInitial: [number, number] = biensAvecCoords[0]
    ? [biensAvecCoords[0].latitude!, biensAvecCoords[0].longitude!]
    : CENTRE_DEFAUT

  if (!mounted) {
    return <div className="h-full min-h-110 w-full animate-pulse bg-slate-100 rounded-2xl" />
  }

  return (
    <div className="relative h-full min-h-115 w-full overflow-hidden select-none">
      {/* BARRE SUPÉRIEURE : Compteur + Vue Globale + Agrandir + Plan/Satellite */}
      <div className="absolute top-3.5 left-13 right-3.5 z-400 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <span className="bg-white/95 backdrop-blur-md text-quasi-noir text-xs font-black px-3 py-1.5 rounded-xl shadow-md border border-slate-200/80 inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-indigo-principal" />
            {biensAvecCoords.length} bien{biensAvecCoords.length > 1 ? 's' : ''}
          </span>

          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locating}
            className={`backdrop-blur-md text-xs font-bold px-3 py-1.5 rounded-xl shadow-md border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              userLocation
                ? 'bg-indigo-principal text-white border-indigo-principal'
                : 'bg-white/95 hover:bg-white text-quasi-noir hover:text-indigo-principal border-slate-200/80'
            }`}
            title="Centrer la carte autour de ma position GPS"
          >
            {locating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5" />
            )}
            <span>Autour de moi</span>
          </button>

          <button
            type="button"
            onClick={resetFullView}
            className="bg-white/95 hover:bg-white backdrop-blur-md text-quasi-noir hover:text-indigo-principal text-xs font-bold px-3 py-1.5 rounded-xl shadow-md border border-slate-200/80 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Réinitialiser le zoom pour voir toute la carte"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Vue globale</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          {onToggleExpand && (
            <button
              type="button"
              onClick={onToggleExpand}
              className="hidden lg:inline-flex items-center gap-1.5 bg-white/95 hover:bg-white backdrop-blur-md text-quasi-noir hover:text-indigo-principal text-xs font-bold px-3 py-1.5 rounded-xl shadow-md border border-slate-200/80 transition-colors cursor-pointer"
              title={isExpanded ? 'Réduire la carte' : 'Agrandir la carte en pleine largeur'}
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Liste + Carte</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Agrandir</span>
                </>
              )}
            </button>
          )}

          <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-md border border-slate-200/80 overflow-hidden flex font-black text-xs">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setMapType('plan')
              }}
              className={`px-3 py-1.5 transition-colors cursor-pointer ${
                mapType === 'plan'
                  ? 'bg-indigo-principal text-white'
                  : 'text-quasi-noir hover:bg-sable-fond'
              }`}
            >
              Plan
            </button>
            <div className="w-px bg-slate-200" />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setMapType('satellite')
              }}
              className={`px-3 py-1.5 transition-colors cursor-pointer ${
                mapType === 'satellite'
                  ? 'bg-indigo-principal text-white'
                  : 'text-quasi-noir hover:bg-sable-fond'
              }`}
            >
              Satellite
            </button>
          </div>
        </div>
      </div>

      {geoNotice && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-400 bg-quasi-noir/92 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg max-w-[90%] truncate pointer-events-none">
          {geoNotice}
        </div>
      )}

      {/* PAVÉ DE DÉPLACEMENT DIRECTIONNEL (Gauche / Droite / Haut / Bas quand la carte est agrandie/zoomée) */}
      <div
        className="absolute right-3.5 top-1/2 -translate-y-1/2 z-400 bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/80 p-1.5 flex flex-col items-center gap-1"
        title="Déplacer la vue sur la carte"
      >
        <button
          type="button"
          onClick={() => panMap(0, -220)}
          className="p-1.5 rounded-lg hover:bg-indigo-50 text-quasi-noir hover:text-indigo-principal transition-colors cursor-pointer"
          aria-label="Déplacer vers le Nord"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => panMap(-260, 0)}
            className="p-1.5 rounded-lg hover:bg-indigo-50 text-quasi-noir hover:text-indigo-principal transition-colors cursor-pointer"
            aria-label="Défiler horizontalement vers la gauche (Ouest)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => panMap(260, 0)}
            className="p-1.5 rounded-lg hover:bg-indigo-50 text-quasi-noir hover:text-indigo-principal transition-colors cursor-pointer"
            aria-label="Défiler horizontalement vers la droite (Est)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => panMap(0, 220)}
          className="p-1.5 rounded-lg hover:bg-indigo-50 text-quasi-noir hover:text-indigo-principal transition-colors cursor-pointer"
          aria-label="Déplacer vers le Sud"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* BANDEAU DE DÉFILEMENT HORIZONTAL EN BAS DE LA CARTE (Curseur Ouest-Est + Mini-cartes défilables) */}
      {biensAvecCoords.length > 0 && (
        <div className="absolute bottom-3 left-3 right-3 z-400 pointer-events-none flex flex-col gap-2">
          {/* Barre de balayage horizontal Ouest ↔ Est quand on zoome */}
          <div className="pointer-events-auto mx-auto w-full max-w-md bg-white/92 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-md border border-slate-200/80 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => panMap(-300, 0)}
              className="text-quasi-noir hover:text-indigo-principal transition-colors cursor-pointer shrink-0"
              title="Défiler vers l'Ouest"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-bold text-ardoise-gris uppercase tracking-wider shrink-0">
              Ouest
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={horizontalPos}
              onChange={(e) => handleHorizontalPanSlider(Number(e.target.value))}
              aria-label="Défilement horizontal de la carte"
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-principal"
            />
            <span className="text-[10px] font-bold text-ardoise-gris uppercase tracking-wider shrink-0">
              Est
            </span>
            <button
              type="button"
              onClick={() => panMap(300, 0)}
              className="text-quasi-noir hover:text-indigo-principal transition-colors cursor-pointer shrink-0"
              title="Défiler vers l'Est"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Carrousel horizontal des biens présents sur la carte */}
          <div className="pointer-events-auto relative flex items-center">
            <button
              type="button"
              onClick={() => scrollStrip('left')}
              className="hidden sm:flex w-8 h-8 rounded-full bg-white/95 shadow-md border border-slate-200 items-center justify-center text-quasi-noir hover:text-indigo-principal shrink-0 mr-1.5 cursor-pointer"
              aria-label="Faire défiler les biens vers la gauche"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={stripRef}
              className="flex items-center gap-2.5 overflow-x-auto py-1 px-1 scroll-smooth w-full"
            >
              {biensBandeau.map((b) => {
                const isSelected = activeBienId === b.id || hoveredBienId === b.id
                const distanceKm = userLocation
                  ? calcDistanceKm(userLocation[0], userLocation[1], b.latitude!, b.longitude!)
                  : null
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => focusBienOnMap(b)}
                    className={`flex items-center gap-2.5 p-1.5 pr-3.5 rounded-2xl bg-white/95 backdrop-blur-md shadow-md border transition-all shrink-0 text-left cursor-pointer ${
                      isSelected
                        ? 'border-indigo-principal ring-2 ring-indigo-principal/25 -translate-y-0.5'
                        : 'border-slate-200/80 hover:border-indigo-principal/40'
                    }`}
                  >
                    <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 bg-slate-100">
                      <Image
                        src={b.image_principale || getFallbackImageForType(b.type)}
                        alt={b.titre}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 max-w-40">
                      <p className="text-[11px] font-extrabold text-quasi-noir truncate leading-tight">
                        {b.quartier || b.ville || b.titre}
                      </p>
                      <p className="text-xs font-black text-indigo-principal leading-tight mt-0.5">
                        {b.prix.toLocaleString('fr-FR')} F
                        {distanceKm !== null && distanceKm < 500 && (
                          <span className="ml-1.5 text-[10px] font-bold text-emeraude">
                            • {distanceKm.toFixed(1).replace('.', ',')} km
                          </span>
                        )}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollStrip('right')}
              className="hidden sm:flex w-8 h-8 rounded-full bg-white/95 shadow-md border border-slate-200 items-center justify-center text-quasi-noir hover:text-indigo-principal shrink-0 ml-1.5 cursor-pointer"
              aria-label="Faire défiler les biens vers la droite"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <MapContainer
        center={centreInitial}
        zoom={biensAvecCoords.length > 0 ? 11 : 10}
        dragging={true}
        scrollWheelZoom={true}
        touchZoom={true}
        doubleClickZoom={true}
        className="h-full min-h-115 w-full z-0"
      >
        <MapInstanceBridge onMapReady={handleMapReady} />

        {mapType === 'plan' ? (
          <TileLayer
            key="plan"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
        ) : (
          <TileLayer
            key="satellite"
            attribution='&copy; <a href="https://maps.google.com">Google Maps</a>'
            url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
            maxZoom={20}
          />
        )}

        <MapBoundsFitter biens={biensAvecCoords} />

        {userLocation && (
          <Marker
            position={userLocation}
            icon={createUserLocationIcon()}
            zIndexOffset={1500}
          />
        )}

        {biensAvecCoords.map((bien) => {
          const isHighlighted = hoveredBienId === bien.id || activeBienId === bien.id
          return (
            <Marker
              key={bien.id}
              position={[bien.latitude!, bien.longitude!]}
              icon={createPhotoIcon(bien, isHighlighted)}
              zIndexOffset={isHighlighted ? 1000 : bien.sponsorise_jusqu_a ? 300 : 0}
              eventHandlers={{
                click: (e) => {
                  setActiveBienId(bien.id)
                  setPopupState({ bien, latlng: e.latlng })
                },
              }}
            />
          )
        })}

        <ManualPopup state={popupState} onClose={() => setPopupState(null)} />
      </MapContainer>
    </div>
  )
}
