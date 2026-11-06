'use client'

import { useState } from 'react'
import { MapPin, Search } from 'lucide-react'

export default function HomeSearchBar() {
    const [searchQuery, setSearchQuery] = useState('')

    return (
        <form 
            action="/recherche" 
            method="get"
            className="w-full max-w-xl bg-white p-2 rounded-2xl shadow-xl shadow-quasi-noir/5 border border-ardoise-gris/15 flex items-center"
        >
            <div className="pl-3 sm:pl-4 pr-2 text-indigo-principal">
                <MapPin className="w-5 h-5" />
            </div>
            <input 
                type="text" 
                name="ville"
                placeholder="Dans quelle ville ou quartier ? (Dakar, Keur Massar, Thiès...)" 
                className="flex-1 bg-transparent border-none outline-none focus:ring-0 text-quasi-noir placeholder-ardoise-gris/60 font-medium py-3 text-sm sm:text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button 
                type="submit"
                className="bg-indigo-principal text-white px-5 sm:px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-600 transition-colors shadow-md cursor-pointer shrink-0 text-sm sm:text-base"
            >
                <Search className="w-4 h-4" />
                <span>Chercher</span>
            </button>
        </form>
    )
}
