'use client'

import { useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Phone, MessageCircle, Clock, AlertCircle, X, History, Star, Flame, Snowflake, LayoutGrid, List, UserPlus, RefreshCw, CalendarCheck, FolderCheck, Home } from 'lucide-react'
import DossierRevue from '@/components/DossierRevue'
import { trackClientEvent } from '@/app/actions/analytics'
import { generateWhatsAppLink, WhatsAppTemplateId } from '@/lib/whatsapp'

type StatutDemande = 'nouveau' | 'contacte' | 'visite_planifiee' | 'dossier_recu' | 'negociation' | 'converti' | 'perdu'

interface CRMEvent {
  id: string
  type_event: 'statut_change' | 'note_added' | 'whatsapp_sent' | 'call_made' | 'visite_planned'
  details: Record<string, unknown> | null
  created_at: string
}

interface Demande {
  id: string
  nom_demandeur: string
  telephone_demandeur: string
  message: string
  statut: StatutDemande
  notes_privees: string | null
  score: 1 | 2 | 3
  budget: number | null
  source: 'site' | 'whatsapp' | 'bouche_a_oreille' | 'autre'
  date_visite: string | null
  resultat_visite: string | null
  prochaine_relance: string | null
  date_dernier_contact: string | null
  created_at: string
  dossier_statut?: string
  dossier_score?: number
  dossier_token?: string
  email_demandeur?: string | null
  profession?: string | null
  revenu_mensuel?: number | null
  type_garant?: string | null
  type_piece?: string | null
  biens: {
    titre: string
    proprietaire_id: string
  }
  crm_events?: CRMEvent[]
}

const STATUTS: { key: StatutDemande, label: string, color: string, border: string }[] = [
  { key: 'nouveau', label: '📩 Nouveau (À appeler)', color: 'bg-blue-100 text-blue-800', border: 'border-blue-200' },
  { key: 'contacte', label: '📞 Déjà appelé', color: 'bg-indigo-100 text-indigo-800', border: 'border-indigo-200' },
  { key: 'visite_planifiee', label: '📅 Visite prévue', color: 'bg-purple-100 text-purple-800', border: 'border-purple-200' },
  { key: 'dossier_recu', label: '📄 Papiers reçus', color: 'bg-pink-100 text-pink-800', border: 'border-pink-200' },
  { key: 'negociation', label: '🤝 En discussion', color: 'bg-yellow-100 text-yellow-800', border: 'border-yellow-200' },
  { key: 'converti', label: '✅ A pris la maison', color: 'bg-green-100 text-green-800', border: 'border-green-200' },
  { key: 'perdu', label: '❌ N\'a pas pris', color: 'bg-gray-100 text-gray-800', border: 'border-gray-200' },
]

export default function DemandesCRM({ initialDemandes }: { initialDemandes: Demande[] }) {
  const [demandes, setDemandes] = useState<Demande[]>(initialDemandes)
  // Par défaut : vue simple en liste de cartes (beaucoup plus facile à comprendre sur téléphone !)
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list')
  const [selectedDemande, setSelectedDemande] = useState<Demande | null>(null)
  const [showWhatsAppTemplates, setShowWhatsAppTemplates] = useState(false)
  const [draggedDemandeId, setDraggedDemandeId] = useState<string | null>(null)
  
  const [filterBien, setFilterBien] = useState<string>('all')
  const [filterStatut, setFilterStatut] = useState<string>('all')
  const [filterDate, setFilterDate] = useState<string>('all')
  
  const supabase = createClient()

  const biensUniques = useMemo(() => {
    const map = new Map()
    demandes.forEach(d => {
      if (!map.has(d.biens.titre)) map.set(d.biens.titre, true)
    })
    return Array.from(map.keys())
  }, [demandes])

  const filteredDemandes = useMemo(() => {
    return demandes.filter(d => {
      if (filterBien !== 'all' && d.biens.titre !== filterBien) return false
      if (filterStatut !== 'all' && d.statut !== filterStatut) return false
      
      if (filterDate !== 'all') {
        const dateD = new Date(d.created_at)
        const now = new Date()
        if (filterDate === '7d') {
          const limit = new Date(now.setDate(now.getDate() - 7))
          if (dateD < limit) return false
        } else if (filterDate === '30d') {
          const limit = new Date(now.setDate(now.getDate() - 30))
          if (dateD < limit) return false
        } else if (filterDate === 'month') {
          if (dateD.getMonth() !== now.getMonth() || dateD.getFullYear() !== now.getFullYear()) return false
        }
      }
      return true
    })
  }, [demandes, filterBien, filterStatut, filterDate])

  // Chiffres simples et compréhensibles par tout le monde
  const kpis = useMemo(() => {
    const totalLeads = filteredDemandes.length
    const nouveaux = filteredDemandes.filter(d => d.statut === 'nouveau').length
    const visites = filteredDemandes.filter(d => d.statut === 'visite_planifiee').length
    const convertis = filteredDemandes.filter(d => d.statut === 'converti').length

    return { totalLeads, nouveaux, visites, convertis }
  }, [filteredDemandes])

  const urgences = useMemo(() => {
    const now = new Date()
    return demandes.filter(d => d.prochaine_relance && new Date(d.prochaine_relance) <= now && !['converti', 'perdu'].includes(d.statut))
  }, [demandes])

  const addEvent = async (demandeId: string, type: CRMEvent['type_event'], details: Record<string, unknown>) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return null

      const { data } = await supabase.from('crm_events').insert({
        demande_id: demandeId,
        profil_id: session.user.id,
        type_event: type,
        details
      }).select().single()
      return data
    } catch (e) {
      console.error(e)
      return null
    }
  }

  const updateDemande = async (id: string, updates: Partial<Demande>, eventType?: CRMEvent['type_event'], eventDetails?: Record<string, unknown>) => {
    try {
      const { error } = await supabase.from('contacts_demandes').update(updates).eq('id', id)
      if (error) throw error
      
      let newEvent: CRMEvent | null = null
      if (eventType) {
        newEvent = await addEvent(id, eventType, eventDetails || {})
      }

      setDemandes(prev => prev.map(d => {
        if (d.id === id) {
          const updated = { ...d, ...updates }
          if (newEvent) {
            updated.crm_events = [newEvent, ...(d.crm_events || [])]
          }
          if (selectedDemande?.id === id) setSelectedDemande(updated)
          return updated
        }
        return d
      }))
      
    } catch (e) {
      console.error("Erreur de mise à jour", e)
    }
  }

  const handleStatusChange = (id: string, newStatut: StatutDemande) => {
    const old = demandes.find(d => d.id === id)?.statut
    updateDemande(id, { statut: newStatut }, 'statut_change', { old, new: newStatut })
    
    if (old !== newStatut) {
      trackClientEvent('lead_status_changed', { demande_id: id, old_status: old, new_status: newStatut })
    }
  }

  const handleWhatsApp = (demande: Demande, templateId: WhatsAppTemplateId) => {
    const url = generateWhatsAppLink(demande.telephone_demandeur, templateId, {
      nom: demande.nom_demandeur,
      bien: demande.biens.titre
    })
    window.open(url, '_blank')
    updateDemande(demande.id, { date_dernier_contact: new Date().toISOString() }, 'whatsapp_sent', { template: templateId })
    setShowWhatsAppTemplates(false)
  }

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedDemandeId(id)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent, newStatut: StatutDemande) => {
    e.preventDefault()
    if (draggedDemandeId) {
      handleStatusChange(draggedDemandeId, newStatut)
      setDraggedDemandeId(null)
    }
  }

  const renderScore = (score: number) => {
    if (score === 3) return <span className="inline-flex items-center gap-1 text-red-600 font-bold bg-red-50 px-2.5 py-1 rounded-full text-xs"><Flame className="w-3.5 h-3.5" /> Très intéressé</span>
    if (score === 2) return <span className="inline-flex items-center gap-1 text-amber-700 font-bold bg-amber-50 px-2.5 py-1 rounded-full text-xs"><Star className="w-3.5 h-3.5" /> Intéressé</span>
    return <span className="inline-flex items-center gap-1 text-blue-600 font-bold bg-blue-50 px-2.5 py-1 rounded-full text-xs"><Snowflake className="w-3.5 h-3.5" /> Simple question</span>
  }

  return (
    <div className="space-y-6">
      
      {/* 4 COMPTEURS SIMPLES */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-ardoise-gris/15 shadow-sm">
          <p className="text-xs font-bold text-ardoise-gris uppercase mb-1">Total des personnes</p>
          <p className="text-2xl font-black text-quasi-noir">{kpis.totalLeads}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-ardoise-gris/15 shadow-sm">
          <p className="text-xs font-bold text-blue-700 uppercase mb-1">Nouveaux à appeler</p>
          <p className="text-2xl font-black text-blue-700">{kpis.nouveaux}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-ardoise-gris/15 shadow-sm">
          <p className="text-xs font-bold text-purple-700 uppercase mb-1">Visites prévues</p>
          <p className="text-2xl font-black text-purple-700">{kpis.visites}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-ardoise-gris/15 shadow-sm">
          <p className="text-xs font-bold text-emeraude uppercase mb-1">Ont pris la maison</p>
          <p className="text-2xl font-black text-emeraude">{kpis.convertis}</p>
        </div>
      </div>

      {/* BARRE DE FILTRES SIMPLE */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl border border-ardoise-gris/15 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Choix Vue Simple / Vue Colonnes */}
          <div className="flex items-center gap-1 bg-sable-fond p-1 rounded-xl border border-ardoise-gris/20 shrink-0">
            <button 
              onClick={() => setViewMode('list')} 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-indigo-principal' : 'text-ardoise-gris hover:text-quasi-noir'}`}
            >
              <List className="w-4 h-4" /> Vue Simple
            </button>
            <button 
              onClick={() => setViewMode('kanban')} 
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${viewMode === 'kanban' ? 'bg-white shadow-sm text-indigo-principal' : 'text-ardoise-gris hover:text-quasi-noir'}`}
            >
              <LayoutGrid className="w-4 h-4" /> Colonnes
            </button>
          </div>

          <select value={filterBien} onChange={e => setFilterBien(e.target.value)} className="text-sm border border-ardoise-gris/20 rounded-xl py-2 px-3 bg-sable-fond text-quasi-noir font-medium">
            <option value="all">Toutes mes maisons</option>
            {biensUniques.map(b => <option key={b} value={b}>{b}</option>)}
          </select>

          <select value={filterStatut} onChange={e => setFilterStatut(e.target.value)} className="text-sm border border-ardoise-gris/20 rounded-xl py-2 px-3 bg-sable-fond text-quasi-noir font-medium">
            <option value="all">Toutes les étapes</option>
            {STATUTS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>

          <select value={filterDate} onChange={e => setFilterDate(e.target.value)} className="text-sm border border-ardoise-gris/20 rounded-xl py-2 px-3 bg-sable-fond text-quasi-noir font-medium">
            <option value="all">Toutes les dates</option>
            <option value="7d">7 derniers jours</option>
            <option value="30d">30 derniers jours</option>
            <option value="month">Ce mois-ci</option>
          </select>
        </div>

        {urgences.length > 0 && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2 rounded-xl flex items-center gap-2 shadow-sm shrink-0">
            <AlertCircle className="w-4 h-4 animate-pulse" />
            <span className="text-xs font-bold">{urgences.length} personne(s) à rappeler aujourd&apos;hui</span>
          </div>
        )}
      </div>

      {/* VUE PAR DÉFAUT : LISTE DE CARTES TRÈS LISIBLE SUR TÉLÉPHONE ET ORDINATEUR */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {filteredDemandes.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-ardoise-gris/30">
              <p className="text-lg font-bold text-quasi-noir mb-1">Aucune demande pour le moment</p>
              <p className="text-sm text-ardoise-gris">Dès qu&apos;un client s&apos;intéresse à l&apos;une de vos maisons, son nom et son numéro s&apos;afficheront ici.</p>
            </div>
          ) : (
            filteredDemandes.map(d => {
              const s = STATUTS.find(x => x.key === d.statut) || STATUTS[0]
              return (
                <div 
                  key={d.id} 
                  className="bg-white rounded-3xl p-5 sm:p-6 border border-ardoise-gris/15 shadow-sm hover:border-indigo-principal/30 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  {/* Infos du client */}
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${s.color}`}>
                        {s.label}
                      </span>
                      {renderScore(d.score)}
                      <span className="text-xs text-ardoise-gris">
                        Reçu le {new Date(d.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-3">
                      <h3 className="text-xl font-black text-quasi-noir">{d.nom_demandeur}</h3>
                      <span className="text-sm font-bold text-indigo-principal">{d.telephone_demandeur}</span>
                    </div>

                    <p className="text-sm font-medium text-quasi-noir/80 flex items-center gap-1.5">
                      <Home className="w-4 h-4 text-ardoise-gris shrink-0" />
                      Intéressé par : <strong>{d.biens.titre}</strong>
                    </p>

                    {d.message && (
                      <p className="text-sm text-ardoise-gris bg-sable-fond p-3 rounded-xl italic">
                        &ldquo;{d.message}&rdquo;
                      </p>
                    )}
                  </div>

                  {/* Gros boutons d'action directe (Appeler, WhatsApp, Changer étape, Détails) */}
                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2.5 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-ardoise-gris/10">
                    <a
                      href={`tel:${d.telephone_demandeur}`}
                      onClick={() => updateDemande(d.id, { date_dernier_contact: new Date().toISOString() }, 'call_made', {})}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-principal text-indigo-principal hover:text-white font-bold text-sm transition-colors"
                    >
                      <Phone className="w-4 h-4" /> Appeler
                    </a>

                    <button
                      onClick={() => handleWhatsApp(d, 'premier_contact')}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:brightness-105 text-white font-bold text-sm transition-all shadow-sm cursor-pointer"
                    >
                      <MessageCircle className="w-4 h-4" /> WhatsApp
                    </button>

                    <select
                      value={d.statut}
                      onChange={(e) => handleStatusChange(d.id, e.target.value as StatutDemande)}
                      className="px-3 py-2.5 rounded-xl bg-sable-fond border border-ardoise-gris/25 text-xs font-bold text-quasi-noir cursor-pointer"
                      aria-label="Changer l'étape"
                    >
                      {STATUTS.map(st => (
                        <option key={st.key} value={st.key}>{st.label}</option>
                      ))}
                    </select>

                    <button
                      onClick={() => setSelectedDemande(d)}
                      className="px-4 py-2.5 rounded-xl bg-white border border-ardoise-gris/25 hover:bg-sable-fond text-quasi-noir font-bold text-xs transition-colors cursor-pointer"
                    >
                      Notes & Détails
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* VUE COLONNES (Optionnelle) */}
      {viewMode === 'kanban' && (
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
          {STATUTS.map(col => {
            const colDemandes = filteredDemandes.filter(d => d.statut === col.key)
            return (
              <div 
                key={col.key} 
                className="min-w-75 w-75 shrink-0 bg-sable-fond/50 rounded-2xl p-3 border border-ardoise-gris/10 snap-start flex flex-col"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, col.key)}
              >
                <div className="flex items-center justify-between mb-3 px-2">
                  <h3 className={`font-bold text-xs px-3 py-1 rounded-full ${col.color}`}>{col.label}</h3>
                  <span className="text-xs font-bold text-ardoise-gris bg-white px-2 py-1 rounded-full">{colDemandes.length}</span>
                </div>
                
                <div className="space-y-3 flex-1">
                  {colDemandes.map(d => (
                    <div 
                      key={d.id} 
                      onClick={() => setSelectedDemande(d)}
                      draggable
                      onDragStart={(e) => handleDragStart(e, d.id)}
                      className={`bg-white p-4 rounded-xl shadow-sm border border-ardoise-gris/10 cursor-pointer hover:border-indigo-principal/40 transition-all group ${draggedDemandeId === d.id ? 'opacity-50 scale-95' : 'hover:-translate-y-1'}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        {renderScore(d.score)}
                        <span className="text-[10px] text-ardoise-gris">
                          {new Date(d.created_at).toLocaleDateString('fr-FR', { day:'numeric', month:'short' })}
                        </span>
                      </div>
                      <h4 className="font-bold text-quasi-noir text-sm mb-1">{d.nom_demandeur}</h4>
                      <p className="text-xs text-ardoise-gris truncate">{d.biens.titre}</p>
                      
                      {d.prochaine_relance && new Date(d.prochaine_relance) < new Date() && (
                        <div className="mt-3 flex items-center gap-1 text-[10px] font-bold text-red-500 bg-red-50 px-2 py-1 rounded w-fit">
                          <Clock className="w-3 h-3" /> Rappel dépassé
                        </div>
                      )}
                    </div>
                  ))}
                  {colDemandes.length === 0 && (
                    <div className="text-center py-6 border-2 border-dashed border-ardoise-gris/20 rounded-xl h-24 flex flex-col items-center justify-center">
                      <p className="text-xs text-ardoise-gris/50">Aucun client ici</p>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* PANNEAU DE DÉTAIL DU CLIENT */}
      {selectedDemande && (
        <div className="fixed inset-0 z-50 flex justify-end bg-quasi-noir/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-xl h-full shadow-2xl overflow-y-auto animate-slide-in-right flex flex-col">
            
            {/* Header Modal */}
            <div className="p-6 border-b border-ardoise-gris/10 bg-sable-fond/30 sticky top-0 z-10 flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-black text-quasi-noir mb-1">{selectedDemande.nom_demandeur}</h2>
                <p className="text-sm text-ardoise-gris flex items-center gap-2 font-bold">
                  <Phone className="w-4 h-4 text-indigo-principal" /> {selectedDemande.telephone_demandeur}
                </p>
              </div>
              <button onClick={() => setSelectedDemande(null)} className="p-2 bg-white rounded-full border border-ardoise-gris/20 hover:bg-sable-fond">
                <X className="w-5 h-5 text-quasi-noir" />
              </button>
            </div>

            <div className="p-6 flex-1 space-y-8">
              
              {/* Actions rapides */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 relative">
                <a 
                  href={`tel:${selectedDemande.telephone_demandeur}`}
                  className="w-full bg-indigo-principal hover:bg-indigo-600 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <Phone className="w-5 h-5" /> Appeler maintenant
                </a>

                <button onClick={() => setShowWhatsAppTemplates(!showWhatsAppTemplates)} className="w-full bg-[#25D366] hover:brightness-105 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all">
                  <MessageCircle className="w-5 h-5" /> Message WhatsApp
                </button>
                
                {showWhatsAppTemplates && (
                  <div className="sm:col-span-2 bg-white rounded-xl shadow-lg border border-ardoise-gris/15 p-2 z-10 grid grid-cols-1 gap-1">
                    <p className="text-xs font-bold text-ardoise-gris px-3 py-1">Choisissez le message WhatsApp prêt à envoyer :</p>
                    <button onClick={() => handleWhatsApp(selectedDemande, 'premier_contact')} className="text-left flex items-center gap-2 px-4 py-2.5 hover:bg-sable-fond rounded-lg text-sm font-bold text-quasi-noir">
                      <UserPlus className="w-4 h-4 text-indigo-principal" /> 1. Répondre pour un premier contact
                    </button>
                    <button onClick={() => handleWhatsApp(selectedDemande, 'relance_prospect')} className="text-left flex items-center gap-2 px-4 py-2.5 hover:bg-sable-fond rounded-lg text-sm font-bold text-quasi-noir">
                      <RefreshCw className="w-4 h-4 text-indigo-principal" /> 2. Demander s&apos;il cherche toujours
                    </button>
                    <button onClick={() => handleWhatsApp(selectedDemande, 'confirmation_visite')} className="text-left flex items-center gap-2 px-4 py-2.5 hover:bg-sable-fond rounded-lg text-sm font-bold text-quasi-noir">
                      <CalendarCheck className="w-4 h-4 text-indigo-principal" /> 3. Confirmer le rendez-vous de visite
                    </button>
                    <button onClick={() => handleWhatsApp(selectedDemande, 'relance_dossier')} className="text-left flex items-center gap-2 px-4 py-2.5 hover:bg-sable-fond rounded-lg text-sm font-bold text-quasi-noir">
                      <FolderCheck className="w-4 h-4 text-indigo-principal" /> 4. Demander ses papiers (CNI...)
                    </button>
                  </div>
                )}
              </div>

              {/* Infos & Étape */}
              <div className="bg-white border border-ardoise-gris/20 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-quasi-noir text-sm uppercase tracking-wider mb-2 border-b border-ardoise-gris/10 pb-2">
                  Où en est ce client ?
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-ardoise-gris block mb-1">Étape actuelle</label>
                    <select 
                      value={selectedDemande.statut}
                      onChange={(e) => handleStatusChange(selectedDemande.id, e.target.value as StatutDemande)}
                      className="w-full text-sm border border-ardoise-gris/20 rounded-xl p-2.5 bg-sable-fond font-bold"
                    >
                      {STATUTS.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-ardoise-gris block mb-1">Niveau d&apos;intérêt</label>
                    <select 
                      value={selectedDemande.score}
                      onChange={(e) => updateDemande(selectedDemande.id, { score: parseInt(e.target.value) as 1|2|3 }, 'note_added', { text: `Intérêt mis à jour: ${e.target.value}` })}
                      className="w-full text-sm border border-ardoise-gris/20 rounded-xl p-2.5 bg-sable-fond font-bold"
                    >
                      <option value={3}>🔥 Très intéressé (Sérieux)</option>
                      <option value={2}>⭐️ Intéressé</option>
                      <option value={1}>❄️ Simple question</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-ardoise-gris block mb-1">Son budget (FCFA)</label>
                    <input 
                      type="number" 
                      defaultValue={selectedDemande.budget || ''}
                      onBlur={(e) => updateDemande(selectedDemande.id, { budget: parseInt(e.target.value) || null })}
                      className="w-full text-sm border border-ardoise-gris/20 rounded-xl p-2.5 bg-sable-fond"
                      placeholder="Ex: 150000"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-ardoise-gris block mb-1">Date pour le rappeler</label>
                    <input 
                      type="date" 
                      defaultValue={selectedDemande.prochaine_relance ? selectedDemande.prochaine_relance.split('T')[0] : ''}
                      onBlur={(e) => updateDemande(selectedDemande.id, { prochaine_relance: e.target.value ? new Date(e.target.value).toISOString() : null })}
                      className="w-full text-sm border border-ardoise-gris/20 rounded-xl p-2.5 bg-sable-fond"
                    />
                  </div>
                </div>
              </div>

              {/* DOSSIER LOCATAIRE */}
              {selectedDemande.dossier_token && (
                <DossierRevue 
                  demande={selectedDemande}
                  onStatutChange={(s) => updateDemande(selectedDemande.id, { dossier_statut: s }, 'note_added', { text: `Statut du dossier mis à jour : ${s}` })}
                />
              )}

              {/* Message initial */}
              <div>
                <h3 className="font-bold text-quasi-noir text-sm uppercase tracking-wider mb-2">Message envoyé par le client</h3>
                <div className="bg-sable-fond/50 p-4 rounded-xl text-sm italic text-ardoise-gris border border-ardoise-gris/10">
                  {selectedDemande.message || "Aucun message écrit."}
                </div>
              </div>

              {/* Notes Privées */}
              <div>
                <h3 className="font-bold text-quasi-noir text-sm uppercase tracking-wider mb-1">Mes notes personnelles</h3>
                <p className="text-xs text-ardoise-gris mb-2">Seul vous pouvez voir ces notes (ex: jour de visite, profession du client...)</p>
                <textarea 
                  defaultValue={selectedDemande.notes_privees || ''}
                  onBlur={(e) => {
                    if (e.target.value !== selectedDemande.notes_privees) {
                      updateDemande(selectedDemande.id, { notes_privees: e.target.value }, 'note_added', { text: "Notes mises à jour" })
                    }
                  }}
                  className="w-full h-28 p-3 border border-ardoise-gris/20 rounded-xl text-sm bg-sable-fond focus:bg-white transition-colors resize-none"
                  placeholder="Écrivez ici ce que vous avez convenu au téléphone..."
                />
              </div>

              {/* HISTORIQUE */}
              <div>
                <h3 className="font-bold text-quasi-noir text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
                  <History className="w-4 h-4" /> Historique avec ce client
                </h3>
                
                <div className="space-y-4 border-l-2 border-ardoise-gris/20 ml-2 pl-4 relative">
                  <div className="relative">
                    <div className="absolute -left-5.25 top-1 w-2 h-2 rounded-full bg-ardoise-gris ring-4 ring-white"></div>
                    <p className="text-xs text-ardoise-gris mb-0.5">{new Date(selectedDemande.created_at).toLocaleString('fr-FR')}</p>
                    <p className="text-sm font-medium text-quasi-noir">Demande reçue via le site</p>
                  </div>
                  
                  {selectedDemande.crm_events?.sort((a,b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()).map(ev => (
                    <div key={ev.id} className="relative">
                      <div className="absolute -left-5.25 top-1 w-2 h-2 rounded-full bg-indigo-principal ring-4 ring-white"></div>
                      <p className="text-xs text-ardoise-gris mb-0.5">{new Date(ev.created_at).toLocaleString('fr-FR')}</p>
                      
                      {ev.type_event === 'statut_change' && (
                        <p className="text-sm text-quasi-noir">
                          Étape changée en <strong className="bg-sable-fond px-1 rounded">{STATUTS.find(s => s.key === ev.details?.new)?.label}</strong>
                        </p>
                      )}
                      {ev.type_event === 'whatsapp_sent' && (
                        <p className="text-sm text-quasi-noir flex items-center gap-1">
                          <MessageCircle className="w-3 h-3 text-green-500" /> Message WhatsApp envoyé
                        </p>
                      )}
                      {ev.type_event === 'call_made' && (
                        <p className="text-sm text-quasi-noir flex items-center gap-1">
                          <Phone className="w-3 h-3 text-indigo-principal" /> Appel téléphonique
                        </p>
                      )}
                      {ev.type_event === 'note_added' && (
                        <p className="text-sm italic text-ardoise-gris">
                          {String(ev.details?.text || '')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  )
}
