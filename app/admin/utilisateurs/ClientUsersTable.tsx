'use client'

import { useState } from 'react'
import { Profile, StatutCompte } from '@/types'
import {
  changerStatutCompte,
  changerRole,
  changerPlanUtilisateur,
  reinitialiserMotDePasseUtilisateur,
} from '@/app/actions/admin'
import { Shield, User, KeyRound, MessageCircle, Search, CheckCircle2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { normalizeSenegalPhone } from '@/lib/utils/phone'
import { getPlanDetails } from '@/lib/config/pricing'

export type AdminUserRow = Profile & {
  totalBiens?: number
  totalLeads?: number
}

export default function ClientUsersTable({ initialUsers }: { initialUsers: AdminUserRow[] }) {
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers)
  const [search, setSearch] = useState('')
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [resetResult, setResetResult] = useState<{
    userId: string
    nom: string
    telephone: string
    newPass: string
  } | null>(null)
  const [planResult, setPlanResult] = useState<{
    nom: string
    telephone: string
    planDisplay: string
  } | null>(null)
  const router = useRouter()

  const filteredUsers = users.filter((u) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      u.nom?.toLowerCase().includes(q) ||
      u.telephone?.toLowerCase().includes(q)
    )
  })

  const handleStatutChange = async (userId: string, nouveauStatut: StatutCompte) => {
    setLoadingId(userId)
    const res = await changerStatutCompte(userId, nouveauStatut)
    if (res.success) {
      setUsers(users.map((u) => (u.id === userId ? { ...u, statut_compte: nouveauStatut } : u)))
      router.refresh()
    } else {
      alert(res.error)
    }
    setLoadingId(null)
  }

  const handlePlanChange = async (userId: string, nouveauPlan: string) => {
    setLoadingId(userId)
    const res = await changerPlanUtilisateur(userId, nouveauPlan)
    if (res.success) {
      const targetUser = users.find((u) => u.id === userId)
      const planInfo = getPlanDetails(nouveauPlan)
      setUsers(
        users.map((u) =>
          u.id === userId
            ? {
                ...u,
                plan_nom: nouveauPlan as Profile['plan_nom'],
                abonnement_actif: nouveauPlan !== 'gratuit',
              }
            : u
        )
      )
      if (targetUser) {
        setPlanResult({
          nom: targetUser.nom,
          telephone: targetUser.telephone || '',
          planDisplay: planInfo.displayName,
        })
      }
      router.refresh()
    } else {
      alert(res.error)
    }
    setLoadingId(null)
  }

  const handleRoleChange = async (userId: string, nouveauRole: 'proprietaire' | 'chercheur' | 'admin') => {
    if (!confirm(`Passer cet utilisateur en ${nouveauRole} ?`)) return

    setLoadingId(userId)
    const res = await changerRole(userId, nouveauRole)
    if (res.success) {
      setUsers(users.map((u) => (u.id === userId ? { ...u, role: nouveauRole } : u)))
      router.refresh()
    } else {
      alert(res.error)
    }
    setLoadingId(null)
  }

  const handleResetPassword = async (user: AdminUserRow) => {
    const nouveauPass = prompt(
      `Entrez le nouveau mot de passe temporaire pour ${user.nom} (minimum 6 caractères) :`,
      '123456'
    )
    if (!nouveauPass) return

    setLoadingId(user.id)
    const res = await reinitialiserMotDePasseUtilisateur(user.id, nouveauPass.trim())
    setLoadingId(null)

    if (res.success) {
      setResetResult({
        userId: user.id,
        nom: user.nom,
        telephone: user.telephone || '',
        newPass: nouveauPass.trim(),
      })
    } else {
      alert(res.error || 'Erreur lors de la réinitialisation du mot de passe.')
    }
  }

  return (
    <div className="space-y-4">
      {/* Barre de recherche par nom ou numéro */}
      <div className="p-4 border-b border-ardoise-gris/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative max-w-md w-full">
          <Search className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Chercher un propriétaire par nom ou numéro (ex: 77...)"
            className="w-full pl-10 pr-4 py-2.5 bg-sable-fond border border-ardoise-gris/20 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-principal"
          />
        </div>
        <span className="text-xs font-bold text-ardoise-gris">
          {filteredUsers.length} utilisateur(s)
        </span>
      </div>

      {/* Bannière de confirmation après changement de forfait */}
      {planResult && (
        <div className="mx-4 p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-bold text-indigo-950 flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-indigo-principal" />
              Forfait « {planResult.planDisplay} » activé pour {planResult.nom} !
            </p>
            <p className="text-xs text-indigo-800">
              Vous pouvez maintenant lui envoyer une confirmation sur WhatsApp en 1 clic.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {planResult.telephone && (
              <a
                href={`https://wa.me/${normalizeSenegalPhone(planResult.telephone).waNumber}?text=${encodeURIComponent(
                  `Bonjour ${planResult.nom} 👋\n\nVotre forfait *${planResult.planDisplay}* est maintenant actif sur TrouveTonAppart ! Vous pouvez publier et gérer vos maisons dès maintenant : ${typeof window !== 'undefined' ? window.location.origin : ''}/mes-annonces`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Confirmer sur WhatsApp à {planResult.nom}
              </a>
            )}
            <button
              onClick={() => setPlanResult(null)}
              className="text-xs font-bold text-indigo-800 hover:underline px-2 py-1"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Bannière de confirmation après réinitialisation de mot de passe */}
      {resetResult && (
        <div className="mx-4 p-4 bg-green-50 border border-green-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-bold text-green-900 flex items-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              Mot de passe réinitialisé pour {resetResult.nom} !
            </p>
            <p className="text-xs text-green-800">
              Nouveau mot de passe : <strong className="px-2 py-0.5 bg-white rounded border border-green-300">{resetResult.newPass}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {resetResult.telephone && (
              <a
                href={`https://wa.me/${normalizeSenegalPhone(resetResult.telephone).waNumber}?text=${encodeURIComponent(
                  `Bonjour ${resetResult.nom}, votre mot de passe sur TrouveTonAppart a été réinitialisé.\n\n📱 Numéro : ${resetResult.telephone}\n🔑 Nouveau mot de passe : ${resetResult.newPass}\n\nVous pouvez vous connecter ici : ${typeof window !== 'undefined' ? window.location.origin : ''}/login`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Envoyer sur WhatsApp à {resetResult.nom}
              </a>
            )}
            <button
              onClick={() => setResetResult(null)}
              className="text-xs font-bold text-green-800 hover:underline px-2 py-1"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-sable-fond/50 text-ardoise-gris text-xs uppercase tracking-wider">
              <th className="p-4 font-bold">Utilisateur</th>
              <th className="p-4 font-bold">Téléphone / WhatsApp</th>
              <th className="p-4 font-bold">Activité</th>
              <th className="p-4 font-bold">Plan</th>
              <th className="p-4 font-bold">Statut</th>
              <th className="p-4 font-bold text-right">Actions & Mot de passe</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ardoise-gris/10">
            {filteredUsers.map((user) => (
              <tr
                key={user.id}
                className={`hover:bg-sable-fond/30 transition-colors ${loadingId === user.id ? 'opacity-50' : ''}`}
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-principal/10 rounded-full flex items-center justify-center text-indigo-principal shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-quasi-noir">{user.nom}</p>
                        {user.role === 'admin' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
                            <Shield className="w-3 h-3" /> ADMIN
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ardoise-gris">
                        Inscrit le {new Date(user.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-sm text-quasi-noir">
                  {user.telephone ? (
                    <a href={`tel:${user.telephone}`} className="font-semibold text-indigo-principal hover:underline">
                      {user.telephone}
                    </a>
                  ) : (
                    <span className="text-ardoise-gris italic text-xs">Non renseigné</span>
                  )}
                </td>
                <td className="p-4 text-xs text-quasi-noir">
                  <span className="font-bold">{user.totalBiens || 0}</span> maison(s) •{' '}
                  <span className="font-bold text-emeraude">{user.totalLeads || 0}</span> contact(s)
                </td>
                <td className="p-4">
                  {user.role === 'proprietaire' ? (
                    <select
                      value={user.plan_nom || 'gratuit'}
                      onChange={(e) => handlePlanChange(user.id, e.target.value)}
                      disabled={loadingId === user.id}
                      className="text-xs font-bold px-2.5 py-1.5 rounded-lg border border-ardoise-gris/20 bg-white text-quasi-noir focus:outline-none focus:ring-2 focus:ring-indigo-principal"
                    >
                      <option value="gratuit">Gratuit (3 biens)</option>
                      <option value="solo">Propriétaire 10 biens (15k)</option>
                      <option value="pro">Agence Pro 50 biens (35k)</option>
                      <option value="business">Grande Agence Illimité (90k)</option>
                    </select>
                  ) : (
                    <span className="text-xs text-ardoise-gris italic">-</span>
                  )}
                </td>
                <td className="p-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      user.statut_compte === 'actif'
                        ? 'bg-emeraude/10 text-emeraude'
                        : 'bg-ardoise-gris/20 text-ardoise-gris'
                    }`}
                  >
                    {user.statut_compte.toUpperCase()}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      onClick={() => handleResetPassword(user)}
                      disabled={loadingId === user.id}
                      className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 hover:bg-amber-200 transition-colors"
                      title="Changer le mot de passe et l'envoyer sur WhatsApp"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Nouveau mot de passe
                    </button>

                    {user.statut_compte === 'actif' ? (
                      <button
                        onClick={() => handleStatutChange(user.id, 'suspendu')}
                        disabled={loadingId === user.id}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-ardoise-gris/10 text-ardoise-gris hover:bg-ardoise-gris hover:text-white transition-colors"
                      >
                        Suspendre
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStatutChange(user.id, 'actif')}
                        disabled={loadingId === user.id}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-emeraude/10 text-emeraude hover:bg-emeraude hover:text-white transition-colors"
                      >
                        Activer
                      </button>
                    )}

                    {user.role !== 'admin' && (
                      <button
                        onClick={() => handleRoleChange(user.id, 'admin')}
                        disabled={loadingId === user.id}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                      >
                        Passer Admin
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
