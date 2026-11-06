'use client'

import { MessageCircle } from 'lucide-react'
import { formatWhatsAppNumber } from '@/lib/whatsapp'

type BoutonWhatsAppProps = {
  locataireNom: string
  mois: string
  annee: number
  montant: number
  paiementId: string
  telephone?: string
}

export default function BoutonWhatsApp({ 
  locataireNom, 
  mois, 
  annee, 
  montant, 
  paiementId, 
  telephone 
}: BoutonWhatsAppProps) {
  
  const handleRelance = () => {
    const urlPaiement = `${window.location.origin}/paiement-loyer/${paiementId}`
    
    const message = `Bonjour ${locataireNom},\n\nPetit rappel concernant le loyer de ${mois} ${annee} (${new Intl.NumberFormat('fr-SN').format(montant)} FCFA).\n\nVous pouvez consulter les détails ou régler via ce lien :\n${urlPaiement}\n\nMerci et bonne journée !`
    const messageEncode = encodeURIComponent(message)
    
    const telPropre = telephone ? formatWhatsAppNumber(telephone) : ''
    const waUrl = telPropre 
      ? `https://wa.me/${telPropre}?text=${messageEncode}` 
      : `https://wa.me/?text=${messageEncode}`

    window.open(waUrl, '_blank')
  }

  return (
    <button 
      onClick={handleRelance}
      className="text-xs font-bold bg-[#25D366]/15 text-[#075E54] px-3.5 py-2 rounded-xl hover:bg-[#25D366] hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
      title="Envoyer un rappel sur WhatsApp"
    >
      <MessageCircle className="w-3.5 h-3.5" />
      Rappel WhatsApp
    </button>
  )
}
