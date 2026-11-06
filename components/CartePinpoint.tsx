'use client'

import { useEffect, useState, useRef, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Configuration de l'icône par défaut de Leaflet
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

type CartePinpointProps = {
    latitude: number
    longitude: number
    onChange: (lat: number, lng: number) => void
}

function MapUpdater({ center }: { center: [number, number] }) {
    const map = useMap()
    useEffect(() => {
        map.setView(center, map.getZoom(), { animate: true })
    }, [center, map])
    return null
}

function DraggableMarker({ lat, lng, onDragEnd }: { lat: number; lng: number; onDragEnd: (lat: number, lng: number) => void }) {
    const markerRef = useRef<L.Marker>(null)

    const eventHandlers = useMemo(
        () => ({
            dragend() {
                const marker = markerRef.current
                if (marker != null) {
                    const newLatLng = marker.getLatLng()
                    onDragEnd(newLatLng.lat, newLatLng.lng)
                }
            },
        }),
        [onDragEnd]
    )

    return (
        <Marker
            draggable={true}
            eventHandlers={eventHandlers}
            position={[lat, lng]}
            ref={markerRef}
            icon={DefaultIcon}
        />
    )
}

export default function CartePinpoint({ latitude, longitude, onChange }: CartePinpointProps) {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) {
        return <div className="h-64 w-full animate-pulse bg-gray-100 rounded-xl" />
    }

    return (
        <div className="w-full h-64 rounded-xl overflow-hidden shadow-inner border border-ardoise-gris/20 relative z-0 mt-3">
            <MapContainer
                center={[latitude, longitude]}
                zoom={14}
                className="h-full w-full"
                scrollWheelZoom={false}
            >
                <TileLayer
                    attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    maxZoom={19}
                />
                <MapUpdater center={[latitude, longitude]} />
                <DraggableMarker lat={latitude} lng={longitude} onDragEnd={onChange} />
            </MapContainer>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-md text-xs font-bold text-indigo-principal text-center border border-ardoise-gris/10 z-1000 pointer-events-none whitespace-nowrap">
                📍 Glissez le point pour ajuster la position exacte
            </div>
        </div>
    )
}
