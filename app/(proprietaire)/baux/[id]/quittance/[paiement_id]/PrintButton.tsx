'use client'

import { Printer } from 'lucide-react'

export default function PrintButton() {
  return (
    <button 
      onClick={() => window.print()}
      className="flex items-center gap-2 bg-indigo-principal text-white px-5 py-2.5 rounded-xl font-bold shadow-sm hover:bg-indigo-600 transition-colors"
    >
      <Printer className="w-5 h-5" />
      Imprimer / PDF
    </button>
  )
}
