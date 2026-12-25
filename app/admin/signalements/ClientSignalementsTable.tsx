'use client'

import { useState } from 'react'
import { StatutSignalement, Signalement } from '@/types'
import { traiterSignalement, modererBien } from '@/app/actions/admin'
import { ShieldAlert, ExternalLink, Check, X, Ban } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function ClientSignalementsTable({ initialSignalements }: { initialSignalements: Signalement[] }) {
  const [signalements, setSignalements] = useState(initialSignalements)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const router = useRouter()

  const handleTraiter = async (signalementId: string, nouveauStatut: StatutSignalement) => {
    setLoadingId(signalementId)
    const res = await traiterSignalement(signalementId, nouveauStatut)
    if (res.success) {
      setSignalements(signalements.map((s) => (s.id === signalementId ? { ...s, statut: nouveauStatut } : s)))
      router.refresh()
    } else {
      alert(res.error)
    }
    setLoadingId(null)
  }

  const handleBloquerAnnonce = async (bienId: string) => {
    if (!confirm('Voulez-vous vraiment suspendre cette annonce ? Elle ne sera plus visible du public.')) return

    setLoadingId(bienId)
    const res = await modererBien(bienId, 'suspendu')
    if (res.success) {
      alert('Annonce suspendue avec succès.')
      router.refresh()
    } else {
      alert(res.error)
    }
    setLoadingId(null)
  }

  const getBadgeStyle = (statut: string) =>
    statut === 'traite'
      ? 'bg-emeraude/15 text-emeraude'
      : statut === 'rejete'
      ? 'bg-slate-200 text-slate-600'
      : 'bg-safran-accent/20 text-amber-900'

  if (signalements.length === 0) {
    return (
      <div className="p-10 text-center text-ardoise-gris">
        Aucun signalement pour le moment.
      </div>
    )
  }

  return (
    <div className="p-3 sm:p-5">
      {/* VUE MOBILE EN CARTES */}
      <div className="lg:hidden space-y-3">
        {signalements.map((sig) => (
          <div
            key={sig.id}
            className={`bg-white border border-slate-200/80 rounded-2xl p-4 space-y-3 ${
              loadingId === sig.id ? 'opacity-50' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-9 h-9 bg-red-50 rounded-xl flex items-center justify-center text-red-500 shrink-0">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-black text-red-600 uppercase text-[11px] tracking-wide">
                    {sig.motif.replace('_', ' ')}
                  </p>
                  <p className="font-bold text-sm text-quasi-noir truncate">
                    {sig.biens?.titre || 'Bien supprimé'}
                  </p>
                  <p className="text-[11px] text-ardoise-gris">
                    {sig.profiles?.nom || 'Anonyme'} • {new Date(sig.created_at).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0 ${getBadgeStyle(sig.statut)}`}>
                {sig.statut}
              </span>
            </div>

            {sig.description && (
              <p className="text-xs text-quasi-noir bg-sable-fond rounded-xl p-3">{sig.description}</p>
            )}

            <div className="flex flex-wrap gap-2">
              {sig.biens && (
                <Link
                  href={`/annonce/${sig.bien_id}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-bold px-3 py-2 rounded-xl bg-indigo-50 text-indigo-principal"
                >
                  Voir <ExternalLink className="w-3 h-3" />
                </Link>
              )}
              {sig.statut === 'nouveau' && (
                <>
                  <button
                    onClick={() => handleTraiter(sig.id, 'traite')}
                    disabled={loadingId === sig.id}
                    className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-black px-3 py-2 rounded-xl bg-emeraude text-white"
                  >
                    <Check className="w-3.5 h-3.5" /> Traité
                  </button>
                  <button
                    onClick={() => handleTraiter(sig.id, 'rejete')}
                    disabled={loadingId === sig.id}
                    className="inline-flex items-center gap-1 text-xs font-bold px-3 py-2 rounded-xl bg-slate-100 text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" /> Rejeter
                  </button>
                  {sig.bien_id && sig.biens?.statut_moderation !== 'suspendu' && (
                    <button
                      onClick={() => handleBloquerAnnonce(sig.bien_id)}
                      disabled={loadingId === sig.bien_id}
                      className="inline-flex items-center gap-1 text-xs font-bold px-3 py-2 rounded-xl bg-red-100 text-red-600"
                      title="Suspendre l'annonce"
                    >
                      <Ban className="w-3.5 h-3.5" />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* VUE DESKTOP */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-sable-fond/60 text-ardoise-gris text-xs uppercase tracking-wider">
              <th className="p-4 font-bold rounded-l-xl">Détails du Signalement</th>
              <th className="p-4 font-bold">Annonce concernée</th>
              <th className="p-4 font-bold">Signaleur</th>
              <th className="p-4 font-bold">Statut</th>
              <th className="p-4 font-bold rounded-r-xl text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {signalements.map((sig) => (
              <tr key={sig.id} className={`hover:bg-sable-fond/40 transition-colors ${loadingId === sig.id ? 'opacity-50' : ''}`}>
                <td className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-500 shrink-0 mt-0.5">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-black text-red-600 uppercase text-xs tracking-wider mb-1">
                        {sig.motif.replace('_', ' ')}
                      </p>
                      <p className="text-sm text-quasi-noir max-w-xs">
                        {sig.description || <span className="italic text-ardoise-gris">Aucune description</span>}
                      </p>
                      <p className="text-xs text-ardoise-gris mt-1">
                        {new Date(sig.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-sm">
                  <p className="font-bold text-quasi-noir line-clamp-1">{sig.biens?.titre || 'Bien supprimé'}</p>
                  {sig.biens && (
                    <Link
                      href={`/annonce/${sig.bien_id}`}
                      target="_blank"
                      className="text-xs font-bold text-indigo-principal inline-flex items-center gap-1 mt-1 hover:underline"
                    >
                      Voir l&apos;annonce <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </td>
                <td className="p-4 text-sm font-bold text-quasi-noir">{sig.profiles?.nom || 'Anonyme'}</td>
                <td className="p-4">
                  <span className={`inline-flex px-3 py-1 rounded-full text-[11px] font-black uppercase ${getBadgeStyle(sig.statut)}`}>
                    {sig.statut}
                  </span>
                </td>
                <td className="p-4 text-right">
                  {sig.statut === 'nouveau' && (
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleTraiter(sig.id, 'traite')}
                        disabled={loadingId === sig.id}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emeraude/15 text-emeraude hover:bg-emeraude hover:text-white transition-colors flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Traité
                      </button>
                      <button
                        onClick={() => handleTraiter(sig.id, 'rejete')}
                        disabled={loadingId === sig.id}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-700 hover:text-white transition-colors flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Rejeter
                      </button>
                      {sig.bien_id && sig.biens?.statut_moderation !== 'suspendu' && (
                        <button
                          onClick={() => handleBloquerAnnonce(sig.bien_id)}
                          disabled={loadingId === sig.bien_id}
                          className="text-xs font-bold px-3 py-1.5 rounded-xl bg-red-100 text-red-600 hover:bg-red-600 hover:text-white transition-colors flex items-center gap-1"
                          title="Bloquer l'annonce (Suspendre)"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
