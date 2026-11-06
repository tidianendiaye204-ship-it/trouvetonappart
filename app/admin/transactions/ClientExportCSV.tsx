'use client'

import { Download } from 'lucide-react'

import type { TransactionLoyer, TransactionSponsoring } from '@/types'

export default function ClientExportCSV({ loyers, sponsos }: { loyers: TransactionLoyer[], sponsos: TransactionSponsoring[] }) {
  const exportToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,"
    
    // En-têtes
    csvContent += "Type,Date,Montant (CFA),Statut\n"
    
    // Ajout des loyers
    if (loyers && loyers.length > 0) {
      loyers.forEach(t => {
        const date = new Date(t.created_at).toLocaleDateString('fr-FR')
        csvContent += `Loyer,${date},${t.montant},${t.statut}\n`
      })
    }
    
    // Ajout des sponsorisations
    if (sponsos && sponsos.length > 0) {
      sponsos.forEach(t => {
        const date = new Date(t.created_at).toLocaleDateString('fr-FR')
        csvContent += `Sponsorisation,${date},${t.montant},${t.statut}\n`
      })
    }

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `transactions_export_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <button 
      onClick={exportToCSV}
      className="flex items-center gap-2 bg-quasi-noir text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-black transition-colors"
    >
      <Download className="w-4 h-4" />
      Exporter CSV
    </button>
  )
}
