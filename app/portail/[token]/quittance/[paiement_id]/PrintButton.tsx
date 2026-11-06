'use client'

import { Printer } from 'lucide-react'

export default function PrintButton() {
  return (
    <button 
      onClick={() => window.print()}
      className="flex items-center gap-2 bg-indigo-principal hover:bg-indigo-600 text-white font-bold px-6 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 print:hidden"
    >
      <Printer className="w-5 h-5" />
      Imprimer / PDF
    </button>
  )
}
