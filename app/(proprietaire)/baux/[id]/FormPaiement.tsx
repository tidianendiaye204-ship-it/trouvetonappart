'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle2, Loader2, Save } from 'lucide-react'

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-2xl bg-sable-fond/80 border border-slate-200/90 text-quasi-noir text-sm font-semibold outline-none transition-all focus:bg-white focus:border-indigo-principal focus:ring-4 focus:ring-indigo-principal/10'

const LABEL_CLASS = 'block text-[11px] font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5'

export default function FormPaiement({
  bailId,
  loyerMensuel,
}: {
  bailId: string
  loyerMensuel: number
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [statut, setStatut] = useState<'paye' | 'en_attente' | 'en_retard'>('paye')
  const router = useRouter()
  const supabase = createClient()

  const moisActuel = new Date().getMonth() + 1
  const anneeActuelle = new Date().getFullYear()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    const formData = new FormData(e.currentTarget)

    try {
      const mois = parseInt(formData.get('mois') as string, 10)
      const annee = parseInt(formData.get('annee') as string, 10)
      const montant = parseFloat(formData.get('montant') as string)
      const date_paiement = statut === 'paye' ? new Date().toISOString() : null

      const { data: existing } = await supabase
        .from('paiements')
        .select('id')
        .eq('bail_id', bailId)
        .eq('mois', mois)
        .eq('annee', annee)
        .maybeSingle()

      if (existing?.id) {
        const { error: updateErr } = await supabase
          .from('paiements')
          .update({ montant, statut, date_paiement })
          .eq('id', existing.id)
        if (updateErr) throw updateErr
      } else {
        const { error: insertError } = await supabase.from('paiements').insert({
          bail_id: bailId,
          mois,
          annee,
          montant,
          statut,
          date_paiement,
        })
        if (insertError) throw insertError
      }

      setSuccess(true)
      setTimeout(() => setSuccess(false), 2800)
      router.refresh()
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'enregistrement.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs">
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-700 rounded-2xl text-xs font-bold">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-emeraude/10 border border-emeraude/25 text-emeraude rounded-2xl text-xs font-black flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> Loyer enregistré
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="col-span-2">
            <label className={LABEL_CLASS}>Mois</label>
            <select name="mois" defaultValue={moisActuel} className={`${INPUT_CLASS} cursor-pointer`}>
              <option value="1">Janvier</option>
              <option value="2">Février</option>
              <option value="3">Mars</option>
              <option value="4">Avril</option>
              <option value="5">Mai</option>
              <option value="6">Juin</option>
              <option value="7">Juillet</option>
              <option value="8">Août</option>
              <option value="9">Septembre</option>
              <option value="10">Octobre</option>
              <option value="11">Novembre</option>
              <option value="12">Décembre</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Année</label>
            <input type="number" name="annee" defaultValue={anneeActuelle} className={INPUT_CLASS} />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Montant</label>
          <div className="relative">
            <input
              type="number"
              name="montant"
              defaultValue={loyerMensuel}
              required
              className={`${INPUT_CLASS} pr-16 font-black`}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-indigo-principal bg-indigo-50 px-2 py-0.5 rounded-md pointer-events-none">
              FCFA
            </span>
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Statut</label>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-sable-fond rounded-2xl border border-slate-200/80">
            {[
              { id: 'paye' as const, label: 'Payé', activeClass: 'bg-emeraude text-white' },
              { id: 'en_attente' as const, label: 'Attente', activeClass: 'bg-quasi-noir text-white' },
              { id: 'en_retard' as const, label: 'Retard', activeClass: 'bg-red-600 text-white' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatut(s.id)}
                className={`py-2 px-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  statut === s.id ? `${s.activeClass} shadow-2xs` : 'text-ardoise-gris hover:text-quasi-noir'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-shimmer w-full flex justify-center items-center gap-2 bg-indigo-principal hover:bg-indigo-800 text-white px-4 py-3.5 rounded-2xl text-sm font-black transition-all shadow-md disabled:opacity-70 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Enregistrer
        </button>
      </form>
    </div>
  )
}
