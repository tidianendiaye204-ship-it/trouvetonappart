import { createClient } from '@/lib/supabase/server'
import type { TransactionLoyer, TransactionSponsoring } from '@/types'
import { Wallet, Star, Gift } from 'lucide-react'
import ClientExportCSV from './ClientExportCSV'
import { APP_FREE_MODE } from '@/lib/config/pricing'

export default async function AdminTransactionsPage() {
  const supabase = await createClient()

  const { data: loyers } = await supabase
    .from('transactions_loyers')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)

  let sponsos: TransactionSponsoring[] = []
  try {
    const { data } = await supabase
      .from('transactions_sponsoring')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
    if (data) sponsos = data
  } catch {
    // La table peut ne pas encore exister
  }

  const formatCFA = (montant: number) => new Intl.NumberFormat('fr-SN').format(montant)
  const totalLoyers = (loyers || [])
    .filter((t: TransactionLoyer) => t.statut === 'paid')
    .reduce((acc: number, t: TransactionLoyer) => acc + (Number(t.montant) || 0), 0)
  const totalSponsos = sponsos
    .filter((t: TransactionSponsoring) => t.statut === 'paid')
    .reduce((acc: number, t: TransactionSponsoring) => acc + (Number(t.montant) || 0), 0)

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir mb-1 flex items-center gap-2.5">
            <Wallet className="w-7 h-7 text-indigo-principal" />
            Paiements &amp; Boosts
          </h1>
          <p className="text-ardoise-gris text-sm">
            Suivi des 50 dernières transactions (Loyers en ligne &amp; Mises en 1ère page).
          </p>
        </div>
        <ClientExportCSV loyers={loyers || []} sponsos={sponsos || []} />
      </div>

      {APP_FREE_MODE && (
        <div className="rounded-2xl bg-emerald-50 border border-emeraude/25 px-5 py-3.5 flex items-center gap-3 text-sm text-emerald-900">
          <Gift className="w-5 h-5 text-emeraude shrink-0" />
          <p>
            <strong>Mode gratuit actif :</strong> les abonnements mensuels sont désactivés pour l&apos;instant. Vous pouvez toujours activer des boosts en 1ère page manuellement depuis <strong>Maisons &amp; Annonces</strong>.
          </p>
        </div>
      )}

      {/* Résumé */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-principal flex items-center justify-center shrink-0">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-ardoise-gris">Total loyers payés (50 derniers)</p>
            <p className="font-display text-2xl font-black text-quasi-noir">{formatCFA(totalLoyers)} FCFA</p>
          </div>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-safran-accent/20 text-amber-800 flex items-center justify-center shrink-0">
            <Star className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-ardoise-gris">Total boosts 1ère page (50 derniers)</p>
            <p className="font-display text-2xl font-black text-quasi-noir">{formatCFA(totalSponsos)} FCFA</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Loyers */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-sable-fond/50 flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-principal">
              <Wallet className="w-4.5 h-4.5" />
            </div>
            <h2 className="font-display text-lg font-black text-quasi-noir">Loyers en ligne</h2>
          </div>
          <div className="overflow-x-auto p-4">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-ardoise-gris border-b border-slate-100 text-xs uppercase">
                  <th className="pb-3 font-bold">Date</th>
                  <th className="pb-3 font-bold">Montant</th>
                  <th className="pb-3 font-bold text-right">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loyers?.length ? (
                  loyers.map((t: TransactionLoyer) => (
                    <tr key={t.id}>
                      <td className="py-3 text-ardoise-gris">{new Date(t.created_at).toLocaleDateString('fr-FR')}</td>
                      <td className="py-3 font-black text-quasi-noir">{formatCFA(t.montant)} FCFA</td>
                      <td className="py-3 text-right">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            t.statut === 'paid' ? 'bg-emeraude/15 text-emeraude' : 'bg-safran-accent/20 text-amber-900'
                          }`}
                        >
                          {t.statut}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-ardoise-gris text-xs">
                      Aucune transaction enregistrée.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sponsorisation */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-sable-fond/50 flex items-center gap-3">
            <div className="w-9 h-9 bg-safran-accent/20 rounded-xl flex items-center justify-center text-amber-800">
              <Star className="w-4.5 h-4.5" />
            </div>
            <h2 className="font-display text-lg font-black text-quasi-noir">Boosts 1ère page</h2>
          </div>
          <div className="overflow-x-auto p-4">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-ardoise-gris border-b border-slate-100 text-xs uppercase">
                  <th className="pb-3 font-bold">Date</th>
                  <th className="pb-3 font-bold">Montant</th>
                  <th className="pb-3 font-bold text-right">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {sponsos.length ? (
                  sponsos.map((t: TransactionSponsoring) => (
                    <tr key={t.id}>
                      <td className="py-3 text-ardoise-gris">{new Date(t.created_at).toLocaleDateString('fr-FR')}</td>
                      <td className="py-3 font-black text-quasi-noir">{formatCFA(t.montant)} FCFA</td>
                      <td className="py-3 text-right">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                            t.statut === 'paid' ? 'bg-emeraude/15 text-emeraude' : 'bg-safran-accent/20 text-amber-900'
                          }`}
                        >
                          {t.statut}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-ardoise-gris text-xs">
                      Aucune transaction enregistrée.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
