import { createClient } from '@/lib/supabase/server'
import type { Profile, Bien } from '@/types'
import { Users } from 'lucide-react'
import ClientUsersTable, { AdminUserRow } from './ClientUsersTable'

type LeadOwner = {
  id: string
  biens?: { proprietaire_id: string }[]
}

type ProfileWithRelations = Profile & {
  biens?: Partial<Bien>[]
}

export default async function AdminUsersPage() {
  const supabase = await createClient()

  const { data: profiles, error } = await supabase
    .from('profiles')
    .select(`
      id,
      nom,
      telephone,
      role,
      plan_nom,
      abonnement_actif,
      statut_compte,
      created_at,
      biens (
        id
      )
    `)
    .order('created_at', { ascending: false })

  if (error) {
    return <div>Erreur lors du chargement des utilisateurs : {error.message}</div>
  }

  const { data: leads } = await supabase
    .from('contacts_demandes')
    .select('id, biens ( proprietaire_id )')

  const leadsByOwner: Record<string, number> = {}
  if (leads) {
    ;(leads as unknown as LeadOwner[]).forEach((lead) => {
      const ownerId = lead.biens?.[0]?.proprietaire_id
      if (ownerId) {
        leadsByOwner[ownerId] = (leadsByOwner[ownerId] || 0) + 1
      }
    })
  }

  const rows: AdminUserRow[] = ((profiles as unknown as ProfileWithRelations[]) || []).map((p) => ({
    ...p,
    totalBiens: p.biens?.length || 0,
    totalLeads: leadsByOwner[p.id] || 0,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-quasi-noir mb-2 flex items-center gap-3">
          <Users className="w-8 h-8 text-indigo-principal" />
          Gestion des Propriétaires & Utilisateurs
        </h1>
        <p className="text-ardoise-gris">
          Recherchez un propriétaire par son numéro, gérez son abonnement ou réinitialisez son mot de passe en 1 clic pour le lui envoyer sur WhatsApp.
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow-lg border border-ardoise-gris/10 overflow-hidden">
        <ClientUsersTable initialUsers={rows} />
      </div>
    </div>
  )
}
