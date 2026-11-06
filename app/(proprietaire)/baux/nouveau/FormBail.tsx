'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Save, Loader2, PlusCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function FormBail({ biens, locataires }: { biens: any[], locataires: any[] }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loyerMensuel, setLoyerMensuel] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const handleBienChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value
    const found = biens.find(b => b.id === selectedId)
    if (found && found.prix) {
      setLoyerMensuel(String(found.prix))
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    
    try {
      const bien_id = formData.get('bien_id') as string
      const locataire_id = formData.get('locataire_id') as string
      const date_debut = formData.get('date_debut') as string
      const date_fin = formData.get('date_fin') as string
      const loyer_mensuel = formData.get('loyer_mensuel') as string

      if (!bien_id || !locataire_id || !date_debut || !loyer_mensuel) {
        throw new Error("Veuillez remplir tous les champs obligatoires.")
      }

      const { error: insertError } = await supabase
        .from('baux')
        .insert({
          bien_id,
          locataire_id,
          date_debut,
          date_fin: date_fin || null,
          loyer_mensuel: parseFloat(loyer_mensuel),
          statut: 'actif'
        })

      if (insertError) throw insertError

      router.push('/baux')
      router.refresh()
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue lors de l'enregistrement.")
      setLoading(false)
    }
  }

  if (biens.length === 0) {
    return (
      <div className="bg-amber-50 text-amber-900 p-6 rounded-2xl border border-amber-200 mb-6">
        <p className="font-bold mb-2">1ère étape : Ajoutez d'abord votre maison</p>
        <p className="text-sm mb-4">Vous devez d'abord créer une annonce pour votre maison ou appartement avant d'établir un contrat de location.</p>
        <Link href="/mes-annonces/nouveau" className="inline-flex items-center gap-2 bg-indigo-principal text-white px-5 py-2.5 rounded-full text-sm font-bold hover:brightness-110">
          <PlusCircle className="w-4 h-4" /> Ajouter ma maison maintenant
        </Link>
      </div>
    )
  }

  if (locataires.length === 0) {
    return (
      <div className="bg-amber-50 text-amber-900 p-6 rounded-2xl border border-amber-200 mb-6">
        <p className="font-bold mb-2">Ajoutez d'abord le nom de votre locataire</p>
        <p className="text-sm mb-4">Enregistrez d'abord les coordonnées de la personne qui va habiter la maison avant de créer son contrat.</p>
        <Link href="/locataires/nouveau" className="inline-flex items-center gap-2 bg-indigo-principal text-white px-5 py-2.5 rounded-full text-sm font-bold hover:brightness-110">
          <PlusCircle className="w-4 h-4" /> Ajouter un locataire maintenant
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-ardoise-gris/10 overflow-hidden shadow-sm p-6 sm:p-8">
      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-500 border border-red-100 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="bien_id" className="block text-sm font-bold text-quasi-noir mb-1.5">1. Quelle maison louez-vous ? *</label>
            <select id="bien_id" name="bien_id" required onChange={handleBienChange} className="w-full px-4 py-2.5 border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal bg-sable-fond outline-none text-quasi-noir transition-all">
              <option value="">-- Choisir la maison ou l'appartement --</option>
              {biens.map(b => (
                <option key={b.id} value={b.id}>{b.titre} {b.prix ? `(${Number(b.prix).toLocaleString('fr-FR')} FCFA)` : ''}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="locataire_id" className="block text-sm font-bold text-quasi-noir mb-1.5">2. Qui est le locataire ? *</label>
            <select id="locataire_id" name="locataire_id" required className="w-full px-4 py-2.5 border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal bg-sable-fond outline-none text-quasi-noir transition-all">
              <option value="">-- Choisir le locataire --</option>
              {locataires.map(l => (
                <option key={l.id} value={l.id}>{l.prenom} {l.nom}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="loyer_mensuel" className="block text-sm font-bold text-quasi-noir mb-1.5">3. Montant du loyer par mois (FCFA) *</label>
            <input type="number" id="loyer_mensuel" name="loyer_mensuel" value={loyerMensuel} onChange={(e) => setLoyerMensuel(e.target.value)} min="0" required className="w-full px-4 py-2.5 border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal bg-sable-fond outline-none text-quasi-noir transition-all placeholder:text-ardoise-gris/50" placeholder="Ex: 150000" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="date_debut" className="block text-sm font-bold text-quasi-noir mb-1.5">4. Date d'entrée dans la maison *</label>
            <input type="date" id="date_debut" name="date_debut" required className="w-full px-4 py-2.5 border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal bg-sable-fond outline-none text-quasi-noir transition-all" />
          </div>
          <div>
            <label htmlFor="date_fin" className="block text-sm font-bold text-quasi-noir mb-1.5">Date de fin (Optionnel)</label>
            <input type="date" id="date_fin" name="date_fin" className="w-full px-4 py-2.5 border border-ardoise-gris/30 rounded-xl focus:ring-2 focus:ring-indigo-principal bg-sable-fond outline-none text-quasi-noir transition-all" />
            <p className="text-xs text-ardoise-gris mt-1.5">Laissez vide si le locataire reste sans date de fin précise.</p>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="flex items-center gap-2 bg-indigo-principal text-white px-8 py-3 rounded-full font-bold hover:brightness-110 transition-all active:scale-95 shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Création...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Créer le contrat
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
