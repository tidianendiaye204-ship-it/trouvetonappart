'use client'

import { useState } from 'react'
import { StatutModeration } from '@/types'
import { modererBien, sponsoriserBienManuel, modererBiensGroupes } from '@/app/actions/admin'
import { verifyPhotos } from '@/app/actions/verification'
import {
  Home,
  ExternalLink,
  Check,
  X,
  Ban,
  Camera,
  ShieldCheck,
  Star,
  Search,
  MessageCircle,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { normalizeSenegalPhone } from '@/lib/utils/phone'
import type { Bien } from '@/types'

type FiltreAnnonce = StatutModeration | 'tout' | 'sponsorise'

export default function ClientAnnoncesTable({ initialAnnonces }: { initialAnnonces: Bien[] }) {
  const [annonces, setAnnonces] = useState(initialAnnonces)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [filtre, setFiltre] = useState<FiltreAnnonce>('tout')
  const [search, setSearch] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const router = useRouter()

  const isSponsoriseActive = (a: Bien) =>
    Boolean(a.sponsorise_jusqu_a && new Date(a.sponsorise_jusqu_a) > new Date())

  const annoncesFiltrees = annonces.filter((a) => {
    if (filtre === 'sponsorise' && !isSponsoriseActive(a)) return false
    if (filtre !== 'tout' && filtre !== 'sponsorise' && a.statut_moderation !== filtre) return false

    if (search.trim()) {
      const q = search.toLowerCase()
      const matchTitre = a.titre?.toLowerCase().includes(q)
      const matchVille = a.ville?.toLowerCase().includes(q)
      const matchProprio = a.profiles?.nom?.toLowerCase().includes(q)
      const matchTel = a.profiles?.telephone?.toLowerCase().includes(q)
      if (!matchTitre && !matchVille && !matchProprio && !matchTel) return false
    }
    return true
  })

  const handleModeration = async (bienId: string, nouveauStatut: StatutModeration) => {
    setLoadingId(bienId)
    const raison =
      nouveauStatut === 'rejete' || nouveauStatut === 'suspendu'
        ? prompt('Raison du rejet/suspension (optionnel) :') || undefined
        : undefined

    const res = await modererBien(bienId, nouveauStatut, raison)
    if (res.success) {
      setAnnonces(annonces.map((a) => (a.id === bienId ? { ...a, statut_moderation: nouveauStatut } : a)))
      router.refresh()
    } else {
      alert(res.error)
    }
    setLoadingId(null)
  }

  const handleVerificationPhotos = async (bienId: string, currentState: boolean) => {
    setLoadingId(bienId)
    const action = currentState ? 'unverify' : 'verify'
    const res = await verifyPhotos(bienId, action)
    if (res.success) {
      setAnnonces(annonces.map((a) => (a.id === bienId ? { ...a, photos_verified: !currentState } : a)))
      router.refresh()
    } else {
      alert(res.error)
    }
    setLoadingId(null)
  }

  const handleSponsoring = async (bienId: string, jours: number) => {
    const annonce = annonces.find((a) => a.id === bienId)
    if (!annonce) return

    const msgConfirm =
      jours <= 0
        ? `Retirer "${annonce.titre}" de la 1ère page ?`
        : `Mettre "${annonce.titre}" en 1ère page pendant ${jours} jours ?`

    if (!confirm(msgConfirm)) return

    setLoadingId(bienId)
    const res = await sponsoriserBienManuel(bienId, jours)
    if (res.success) {
      setAnnonces(
        annonces.map((a) =>
          a.id === bienId
            ? {
                ...a,
                sponsorise_jusqu_a: res.nouvelleDate ?? null,
                ...(jours > 0 ? { publie: true, statut_moderation: 'valide' as StatutModeration } : {}),
              }
            : a
        )
      )
      router.refresh()
    } else {
      alert(res.error)
    }
    setLoadingId(null)
  }

  const handleBulkModeration = async (nouveauStatut: StatutModeration) => {
    if (selectedIds.length === 0) return
    if (!confirm(`Voulez-vous vraiment passer ces ${selectedIds.length} annonces en "${nouveauStatut}" ?`)) return

    setLoadingId('bulk')
    const res = await modererBiensGroupes(selectedIds, nouveauStatut)
    if (res.success) {
      setAnnonces(
        annonces.map((a) => (selectedIds.includes(a.id) ? { ...a, statut_moderation: nouveauStatut } : a))
      )
      setSelectedIds([])
      router.refresh()
    } else {
      alert(res.error)
    }
    setLoadingId(null)
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === annoncesFiltrees.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(annoncesFiltrees.map((a) => a.id))
    }
  }

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id))
    } else {
      setSelectedIds([...selectedIds, id])
    }
  }

  const FILTRES_LABELS: { id: FiltreAnnonce; label: string }[] = [
    { id: 'tout', label: `Toutes (${annonces.length})` },
    { id: 'sponsorise', label: `⭐ En 1ère page (${annonces.filter(isSponsoriseActive).length})` },
    { id: 'en_attente', label: `En attente (${annonces.filter((a) => a.statut_moderation === 'en_attente').length})` },
    { id: 'valide', label: 'Validées' },
    { id: 'rejete', label: 'Rejetées' },
    { id: 'suspendu', label: 'Suspendues' },
  ]

  return (
    <div className="p-4 relative pb-24">
      {/* Barre de recherche + Filtres */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {FILTRES_LABELS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFiltre(f.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                filtre === f.id
                  ? 'bg-quasi-noir text-white'
                  : 'bg-sable-fond text-ardoise-gris hover:bg-ardoise-gris/20'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Chercher titre, ville, propriétaire, 77..."
            className="w-full pl-10 pr-4 py-2.5 bg-sable-fond border border-ardoise-gris/20 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-principal"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-200">
          <thead>
            <tr className="bg-sable-fond/50 text-ardoise-gris text-xs uppercase tracking-wider">
              <th className="p-4 font-bold rounded-l-xl w-10">
                <input
                  type="checkbox"
                  checked={annoncesFiltrees.length > 0 && selectedIds.length === annoncesFiltrees.length}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded border-ardoise-gris/30 text-indigo-principal focus:ring-indigo-principal"
                />
              </th>
              <th className="p-4 font-bold">Maison / Annonce</th>
              <th className="p-4 font-bold">Propriétaire</th>
              <th className="p-4 font-bold">Prix</th>
              <th className="p-4 font-bold">Mise en 1ère Page (Admin)</th>
              <th className="p-4 font-bold">Statut & Confiance</th>
              <th className="p-4 font-bold rounded-r-xl text-right">Modération</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ardoise-gris/10">
            {annoncesFiltrees.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-ardoise-gris">
                  Aucune annonce trouvée pour ce filtre.
                </td>
              </tr>
            ) : null}

            {annoncesFiltrees.map((annonce) => {
              const estSponsorise = isSponsoriseActive(annonce)
              const telProprio = annonce.profiles?.telephone
              const waProprio = telProprio ? normalizeSenegalPhone(telProprio).waNumber : ''

              return (
                <tr
                  key={annonce.id}
                  className={`hover:bg-sable-fond/30 transition-colors ${
                    loadingId === annonce.id || loadingId === 'bulk' ? 'opacity-50' : ''
                  }`}
                >
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(annonce.id)}
                      onChange={() => toggleSelect(annonce.id)}
                      className="w-4 h-4 rounded border-ardoise-gris/30 text-indigo-principal focus:ring-indigo-principal"
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-safran-accent/10 rounded-xl flex items-center justify-center text-safran-accent shrink-0">
                        <Home className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-quasi-noir line-clamp-1">{annonce.titre}</p>
                        </div>
                        <p className="text-xs text-ardoise-gris">
                          {annonce.ville} • {annonce.type}
                        </p>
                        <Link
                          href={`/annonce/${annonce.id}`}
                          target="_blank"
                          className="text-xs font-bold text-indigo-principal flex items-center gap-1 mt-1 hover:underline"
                        >
                          Voir l&apos;annonce <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm">
                    <p className="font-bold text-quasi-noir">{annonce.profiles?.nom || 'Propriétaire'}</p>
                    {telProprio && (
                      <a href={`tel:${telProprio}`} className="text-xs text-indigo-principal font-semibold hover:underline">
                        {telProprio}
                      </a>
                    )}
                  </td>
                  <td className="p-4">
                    <p className="font-black text-quasi-noir">
                      {new Intl.NumberFormat('fr-SN').format(annonce.prix)} FCFA
                    </p>
                    <p className="text-xs text-ardoise-gris uppercase">{annonce.transaction}</p>
                  </td>

                  {/* Contrôle Admin de Mise en 1ère Page */}
                  <td className="p-4">
                    <div className="space-y-2">
                      {estSponsorise ? (
                        <div className="inline-flex items-center gap-1.5 bg-safran-accent/20 text-quasi-noir px-3 py-1 rounded-full text-xs font-black">
                          <Star className="w-3.5 h-3.5 fill-safran-accent text-safran-accent" />
                          En 1ère page jusqu&apos;au{' '}
                          {new Date(annonce.sponsorise_jusqu_a!).toLocaleDateString('fr-FR')}
                        </div>
                      ) : (
                        <span className="text-xs text-ardoise-gris font-medium block">
                          Affichage normal
                        </span>
                      )}

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          onClick={() => handleSponsoring(annonce.id, 7)}
                          disabled={loadingId === annonce.id}
                          className="px-2.5 py-1 rounded-lg bg-safran-accent/15 hover:bg-safran-accent text-quasi-noir text-xs font-bold transition-colors"
                          title="Mettre en 1ère page pendant 7 jours"
                        >
                          +7j
                        </button>
                        <button
                          onClick={() => handleSponsoring(annonce.id, 14)}
                          disabled={loadingId === annonce.id}
                          className="px-2.5 py-1 rounded-lg bg-safran-accent/15 hover:bg-safran-accent text-quasi-noir text-xs font-bold transition-colors"
                          title="Mettre en 1ère page pendant 14 jours"
                        >
                          +14j
                        </button>
                        <button
                          onClick={() => handleSponsoring(annonce.id, 30)}
                          disabled={loadingId === annonce.id}
                          className="px-2.5 py-1 rounded-lg bg-safran-accent/15 hover:bg-safran-accent text-quasi-noir text-xs font-bold transition-colors"
                          title="Mettre en 1ère page pendant 30 jours"
                        >
                          +30j
                        </button>
                        {estSponsorise && (
                          <button
                            onClick={() => handleSponsoring(annonce.id, 0)}
                            disabled={loadingId === annonce.id}
                            className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors"
                            title="Retirer de la 1ère page"
                          >
                            Retirer
                          </button>
                        )}
                      </div>

                      {estSponsorise && waProprio && (
                        <a
                          href={`https://wa.me/${waProprio}?text=${encodeURIComponent(
                            `Bonjour ${annonce.profiles?.nom || ''}, votre annonce "${annonce.titre}" est maintenant affichée en 1ère page sur TrouveTonAppart jusqu'au ${new Date(annonce.sponsorise_jusqu_a!).toLocaleDateString('fr-FR')} ! ⭐`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-green-600 hover:underline"
                        >
                          <MessageCircle className="w-3 h-3" /> Prévenir le propriétaire sur WhatsApp
                        </a>
                      )}
                    </div>
                  </td>

                  <td className="p-4">
                    <div className="flex flex-col gap-1.5 items-start">
                      <div>
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            annonce.statut_moderation === 'valide'
                              ? 'bg-emeraude/10 text-emeraude'
                              : annonce.statut_moderation === 'rejete'
                              ? 'bg-red-100 text-red-600'
                              : annonce.statut_moderation === 'suspendu'
                              ? 'bg-ardoise-gris/20 text-ardoise-gris'
                              : 'bg-safran-accent/20 text-safran-accent'
                          }`}
                        >
                          {annonce.statut_moderation
                            ? annonce.statut_moderation.replace('_', ' ').toUpperCase()
                            : 'EN ATTENTE'}
                        </span>
                        {!annonce.publie && (
                          <span className="ml-1.5 text-[10px] text-ardoise-gris uppercase font-bold">
                            (Brouillon)
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handleVerificationPhotos(annonce.id, !!annonce.photos_verified)}
                        disabled={loadingId === annonce.id}
                        className={`text-xs font-bold px-2 py-1 rounded flex items-center gap-1 transition-colors ${
                          annonce.photos_verified
                            ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                            : 'bg-ardoise-gris/10 text-ardoise-gris hover:bg-ardoise-gris/20'
                        }`}
                      >
                        <Camera className="w-3 h-3" />
                        {annonce.photos_verified ? 'Photos certifiées' : 'Certifier photos'}
                      </button>
                    </div>
                  </td>

                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      {annonce.statut_moderation !== 'valide' && (
                        <button
                          onClick={() => handleModeration(annonce.id, 'valide')}
                          disabled={loadingId === annonce.id}
                          className="p-2 rounded-lg bg-emeraude/10 text-emeraude hover:bg-emeraude hover:text-white transition-colors"
                          title="Valider"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}

                      {annonce.statut_moderation === 'en_attente' && (
                        <button
                          onClick={() => handleModeration(annonce.id, 'rejete')}
                          disabled={loadingId === annonce.id}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                          title="Rejeter"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}

                      {annonce.statut_moderation === 'valide' && (
                        <button
                          onClick={() => handleModeration(annonce.id, 'suspendu')}
                          disabled={loadingId === annonce.id}
                          className="p-2 rounded-lg bg-ardoise-gris/10 text-ardoise-gris hover:bg-ardoise-gris hover:text-white transition-colors"
                          title="Suspendre"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Barre d'actions groupées (flottante) */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 md:left-[calc(50%+8rem)] bg-quasi-noir text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-6 z-50 animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-principal text-xs font-bold">
              {selectedIds.length}
            </span>
            <span className="text-sm font-bold">sélectionnées</span>
          </div>

          <div className="h-6 w-px bg-white/20"></div>

          <div className="flex gap-2">
            <button
              onClick={() => handleBulkModeration('valide')}
              disabled={loadingId === 'bulk'}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emeraude/20 text-emeraude hover:bg-emeraude hover:text-quasi-noir transition-colors text-sm font-bold"
            >
              <Check className="w-4 h-4" /> Valider
            </button>
            <button
              onClick={() => handleBulkModeration('rejete')}
              disabled={loadingId === 'bulk'}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-colors text-sm font-bold"
            >
              <X className="w-4 h-4" /> Rejeter
            </button>
            <button
              onClick={() => handleBulkModeration('suspendu')}
              disabled={loadingId === 'bulk'}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 text-white hover:bg-white hover:text-quasi-noir transition-colors text-sm font-bold"
            >
              <Ban className="w-4 h-4" /> Suspendre
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
