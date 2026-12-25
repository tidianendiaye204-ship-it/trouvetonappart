'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Calendar, Home, Loader2, PlusCircle, Save, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const INPUT_CLASS =
  'w-full px-4 py-3 rounded-2xl bg-sable-fond/80 border border-slate-200/90 text-quasi-noir text-sm font-semibold placeholder:text-ardoise-gris/50 placeholder:font-normal outline-none transition-all focus:bg-white focus:border-indigo-principal focus:ring-4 focus:ring-indigo-principal/10'

const LABEL_CLASS = 'block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5'

export default function FormBail({ biens, locataires }: { biens: any[]; locataires: any[] }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loyerMensuel, setLoyerMensuel] = useState('')
  const router = useRouter()
  const supabase = createClient()
  const todayIso = new Date().toISOString().split('T')[0]

  const handleBienChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value
    const found = biens.find((b) => b.id === selectedId)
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
        throw new Error('Remplissez tous les champs obligatoires.')
      }

      const { error: insertError } = await supabase.from('baux').insert({
        bien_id,
        locataire_id,
        date_debut,
        date_fin: date_fin || null,
        loyer_mensuel: parseFloat(loyer_mensuel),
        statut: 'actif',
      })

      if (insertError) throw insertError

      router.push('/baux')
      router.refresh()
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'enregistrement.")
      setLoading(false)
    }
  }

  if (biens.length === 0) {
    return (
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-display font-black text-quasi-noir">Aucun bien enregistré</p>
          <p className="text-xs text-ardoise-gris mt-0.5">
            Ajoutez d&apos;abord un logement avant de créer un contrat.
          </p>
        </div>
        <Link
          href="/mes-annonces/nouveau"
          className="inline-flex items-center gap-2 bg-indigo-principal text-white px-5 py-2.5 rounded-2xl text-xs font-black shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-safran-accent" /> Ajouter un bien
        </Link>
      </div>
    )
  }

  if (locataires.length === 0) {
    return (
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-display font-black text-quasi-noir">Aucun locataire enregistré</p>
          <p className="text-xs text-ardoise-gris mt-0.5">
            Ajoutez d&apos;abord votre locataire pour établir son contrat.
          </p>
        </div>
        <Link
          href="/locataires/nouveau"
          className="inline-flex items-center gap-2 bg-indigo-principal text-white px-5 py-2.5 rounded-2xl text-xs font-black shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-safran-accent" /> Ajouter un locataire
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-8">
      {error && (
        <div className="mb-5 p-3.5 bg-red-50 text-red-700 border border-red-100 rounded-2xl text-xs font-bold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bien_id" className={LABEL_CLASS}>
              Logement *
            </label>
            <div className="relative">
              <Home className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="bien_id"
                name="bien_id"
                required
                defaultValue=""
                onChange={handleBienChange}
                className={`${INPUT_CLASS} pl-10 cursor-pointer`}
              >
                <option value="" disabled>
                  Choisir le bien...
                </option>
                {biens.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.titre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="locataire_id" className={LABEL_CLASS}>
              Locataire *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="locataire_id"
                name="locataire_id"
                required
                defaultValue=""
                className={`${INPUT_CLASS} pl-10 cursor-pointer`}
              >
                <option value="" disabled>
                  Choisir le locataire...
                </option>
                {locataires.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.prenom} {l.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="loyer_mensuel" className={LABEL_CLASS}>
            Loyer mensuel *
          </label>
          <div className="relative">
            <input
              type="number"
              id="loyer_mensuel"
              name="loyer_mensuel"
              value={loyerMensuel}
              onChange={(e) => setLoyerMensuel(e.target.value)}
              min="0"
              required
              className={`${INPUT_CLASS} pr-16 font-black`}
              placeholder="150000"
            />
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-black text-indigo-principal bg-indigo-50 px-2 py-0.5 rounded-md pointer-events-none">
              FCFA
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="date_debut" className={LABEL_CLASS}>
              Date d&apos;entrée *
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                id="date_debut"
                name="date_debut"
                defaultValue={todayIso}
                required
                className={`${INPUT_CLASS} pl-10`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="date_fin" className={LABEL_CLASS}>
              Date de fin (optionnel)
            </label>
            <input type="date" id="date_fin" name="date_fin" className={INPUT_CLASS} />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="btn-shimmer w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-principal hover:bg-indigo-800 text-white px-7 py-3.5 rounded-2xl text-sm font-black transition-all active:scale-98 shadow-lg shadow-indigo-principal/20 disabled:opacity-70 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {loading ? 'Création...' : 'Créer le contrat'}
          </button>
        </div>
      </form>
    </div>
  )
}
