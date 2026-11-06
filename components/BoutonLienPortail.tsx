'use client'

import { useState } from 'react'
import { Link2, Check, MessageCircle } from 'lucide-react'

export default function BoutonLienPortail({ token, prenom }: { token: string, prenom: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    const url = `${window.location.origin}/portail/${token}`
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleWhatsApp = () => {
    const url = `${window.location.origin}/portail/${token}`
    const text = encodeURIComponent(`Bonjour ${prenom},\nVoici le lien vers votre Espace Locataire personnel pour voir vos loyers payés et télécharger vos reçus (quittances) :\n\n${url}`)
    window.open(`https://wa.me/?text=${text}`, '_blank')
  }

  return (
    <div className="flex flex-wrap gap-1.5 justify-end mt-2">
      <button 
        onClick={handleCopy}
        className="text-xs font-bold text-indigo-principal hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
        title="Copier le lien de l'espace locataire"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Link2 className="w-3.5 h-3.5" />}
        {copied ? 'Lien copié !' : 'Copier lien locataire'}
      </button>
      
      <button 
        onClick={handleWhatsApp}
        className="text-xs font-bold text-white bg-[#25D366] hover:brightness-105 px-3 py-1.5 rounded-xl flex items-center gap-1 transition-all cursor-pointer"
      >
        <MessageCircle className="w-3.5 h-3.5" /> Envoyer son lien
      </button>
    </div>
  )
}
