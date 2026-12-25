'use client'

import { useState } from 'react'
import { StatutModeration } from '@/types'
import {
  modererBien,
  sponsoriserBienManuel,
  modererBiensGroupes,
  attribuerBienProprietaire,
  supprimerBienAdmin,
  supprimerBiensGroupesAdmin,
} from '@/app/actions/admin'
import { verifyPhotos } from '@/app/actions/verification'
import {
  Home,
  ExternalLink,
  Check,
  X,
  Ban,
  Camera,
  Star,
  Search,
  MessageCircle,
  Phone,
  UserCheck,
  Edit,
  Trash2,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { normalizeSenegalPhone } from '@/lib/utils/phone'
import type { Bien } from '@/types'

type FiltreAnnonce = StatutModeration | 'tout' | 'sponsorise'

type ProprietaireOption = {
  id: string
  nom: string
  telephone: string | null
  role: string
}

export default function ClientAnnoncesTable({
  initialAnnonces,
  proprietaires = [],
}: {
  initialAnnonces: Bien[]
  proprietaires?: ProprietaireOption[]
}) {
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

  const handleAttributionProprietaire = async (bienId: string, nouveauProprietaireId: string) => {
    const annonce = annonces.find((a) => a.id === bienId)
    const cible = proprietaires.find((p) => p.id === nouveauProprietaireId)
    if (!annonce || !cible || annonce.proprietaire_id === nouveauProprietaireId) return

    if (
      !confirm(
        `Attribuer l'annonce "${annonce.titre}" au compte de ${cible.nom || 'ce propriétaire'}${
          cible.telephone ? ` (${cible.telephone})` : ''
        } ?`
      )
    ) {
      return
    }

    setLoadingId(bienId)
    const res = await attribuerBienProprietaire(bienId, nouveauProprietaireId)
    if (res.success && res.proprietaire) {
      setAnnonces(
        annonces.map((a) =>
          a.id === bienId
            ? {
                ...a,
                proprietaire_id: nouveauProprietaireId,
                profiles: {
                  ...a.profiles,
                  nom: res.proprietaire.nom,
                  telephone: res.proprietaire.telephone,
                  is_verified: res.proprietaire.is_verified,
                },
              }
            : a
        )
      )
      router.refresh()
    } else {
      alert(res.error || 'Impossible de réattribuer cette annonce.')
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

  const handleSuppressionAdmin = async (bienId: string) => {
    const annonce = annonces.find((a) => a.id === bienId)
    if (!annonce) return

    if (
      !confirm(
        `Supprimer définitivement l'annonce "${annonce.titre}" ? Cette action est irréversible.`
      )
    ) {
      return
    }

    setLoadingId(bienId)
    const res = await supprimerBienAdmin(bienId)
    if (res.success) {
      setAnnonces((prev) => prev.filter((a) => a.id !== bienId))
      setSelectedIds((prev) => prev.filter((id) => id !== bienId))
      router.refresh()
    } else {
      alert(res.error || 'Erreur lors de la suppression.')
    }
    setLoadingId(null)
  }

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return
    if (
      !confirm(
        `Supprimer définitivement ces ${selectedIds.length} annonce(s) ? Cette action est irréversible.`
      )
    ) {
      return
    }

    setLoadingId('bulk')
    const res = await supprimerBiensGroupesAdmin(selectedIds)
    if (res.success) {
      setAnnonces((prev) => prev.filter((a) => !selectedIds.includes(a.id)))
      setSelectedIds([])
      router.refresh()
    } else {
      alert(res.error || 'Erreur lors de la suppression groupée.')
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
    { id: 'sponsorise', label: `1ère page (${annonces.filter(isSponsoriseActive).length})` },
    { id: 'en_attente', label: `En attente (${annonces.filter((a) => a.statut_moderation === 'en_attente').length})` },
    { id: 'valide', label: 'Validées' },
    { id: 'rejete', label: 'Rejetées' },
    { id: 'suspendu', label: 'Suspendues' },
  ]

  const getModerationBadgeClass = (statut?: string | null) =>
    statut === 'valide'
      ? 'bg-emeraude/15 text-emeraude'
      : statut === 'rejete'
      ? 'bg-red-100 text-red-700'
      : statut === 'suspendu'
      ? 'bg-slate-200 text-slate-700'
      : 'bg-safran-accent/20 text-amber-900'

  return (
    <div className="p-3 sm:p-5 relative pb-24 space-y-5">
      {/* Barre de recherche + Filtres */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTRES_LABELS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFiltre(f.id)}
              className={`px-3.5 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${
                filtre === f.id
                  ? 'bg-indigo-principal text-white shadow-sm'
                  : 'bg-sable-fond text-ardoise-gris hover:bg-slate-200/70 hover:text-quasi-noir'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Chercher titre, ville, proprio, 77..."
            className="w-full pl-10 pr-4 py-2.5 bg-sable-fond border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-principal focus:bg-white transition-all"
          />
        </div>
      </div>

      {annoncesFiltrees.length === 0 ? (
        <div className="p-10 text-center text-ardoise-gris bg-sable-fond/50 rounded-2xl border border-dashed border-slate-200">
          Aucune annonce trouvée pour ce filtre.
        </div>
      ) : (
        <>
          {/* VUE MOBILE & TABLETTE EN CARTES */}
          <div className="lg:hidden space-y-3">
            {annoncesFiltrees.map((annonce) => {
              const estSponsorise = isSponsoriseActive(annonce)
              const telProprio = annonce.profiles?.telephone
              const waProprio = telProprio ? normalizeSenegalPhone(telProprio).waNumber : ''

              return (
                <div
                  key={annonce.id}
                  className={`bg-white border rounded-2xl p-4 space-y-3.5 shadow-2xs ${
                    estSponsorise ? 'border-safran-accent ring-1 ring-safran-accent/30' : 'border-slate-200/80'
                  } ${loadingId === annonce.id ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase mb-1.5 ${getModerationBadgeClass(annonce.statut_moderation)}`}
                      >
                        {annonce.statut_moderation ? annonce.statut_moderation.replace('_', ' ') : 'EN ATTENTE'}
                      </span>
                      <p className="font-display font-black text-quasi-noir text-base leading-snug">
                        {annonce.titre}
                      </p>
                      <p className="text-xs text-ardoise-gris mt-0.5">
                        {annonce.ville} • {annonce.type} •{' '}
                        <strong className="text-indigo-principal">
                          {new Intl.NumberFormat('fr-SN').format(annonce.prix)} FCFA
                        </strong>
                      </p>
                    </div>
                    <Link
                      href={`/annonce/${annonce.id}`}
                      target="_blank"
                      className="p-2 rounded-xl bg-indigo-50 text-indigo-principal shrink-0"
                      title="Voir l'annonce"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>

                  {/* Proprio + Attribution Conciergerie */}
                  <div className="bg-sable-fond rounded-xl px-3 py-2.5 text-xs space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-quasi-noir truncate">
                        {annonce.profiles?.nom || 'Propriétaire'}
                      </span>
                      {telProprio && (
                        <a href={`tel:${telProprio}`} className="font-bold text-indigo-principal inline-flex items-center gap-1 shrink-0">
                          <Phone className="w-3 h-3" /> {telProprio}
                        </a>
                      )}
                    </div>
                    {proprietaires.length > 0 && (
                      <div className="flex items-center gap-1.5 pt-1 border-t border-slate-200/70">
                        <UserCheck className="w-3.5 h-3.5 text-indigo-principal shrink-0" />
                        <select
                          value={annonce.proprietaire_id || ''}
                          disabled={loadingId === annonce.id}
                          onChange={(e) => handleAttributionProprietaire(annonce.id, e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold text-quasi-noir outline-none focus:ring-1 focus:ring-indigo-principal"
                          aria-label="Attribuer à un propriétaire"
                        >
                          {proprietaires.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nom || 'Utilisateur'} {p.telephone ? `(${p.telephone})` : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Boost 1ère page */}
                  <div className="space-y-2 pt-1">
                    {estSponsorise && (
                      <p className="inline-flex items-center gap-1.5 bg-safran-accent/20 text-quasi-noir px-2.5 py-1 rounded-full text-[11px] font-black">
                        <Star className="w-3 h-3 fill-safran-accent text-safran-accent" />
                        1ère page jusqu&apos;au {new Date(annonce.sponsorise_jusqu_a!).toLocaleDateString('fr-FR')}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {[7, 14, 30].map((j) => (
                        <button
                          key={j}
                          onClick={() => handleSponsoring(annonce.id, j)}
                          disabled={loadingId === annonce.id}
                          className="px-3 py-1.5 rounded-lg bg-safran-accent/20 hover:bg-safran-accent text-quasi-noir text-xs font-black transition-colors"
                        >
                          +{j}j
                        </button>
                      ))}
                      {estSponsorise && (
                        <button
                          onClick={() => handleSponsoring(annonce.id, 0)}
                          disabled={loadingId === annonce.id}
                          className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-bold"
                        >
                          Retirer
                        </button>
                      )}
                      {estSponsorise && waProprio && (
                        <a
                          href={`https://wa.me/${waProprio}?text=${encodeURIComponent(
                            `Bonjour ${annonce.profiles?.nom || ''}, votre annonce "${annonce.titre}" est maintenant en 1ère page sur TrouveTonAppart jusqu'au ${new Date(annonce.sponsorise_jusqu_a!).toLocaleDateString('fr-FR')}.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-xs font-bold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Prévenir
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Boutons modération */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => handleVerificationPhotos(annonce.id, !!annonce.photos_verified)}
                      disabled={loadingId === annonce.id}
                      className={`text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 ${
                        annonce.photos_verified
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-sable-fond text-ardoise-gris'
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      {annonce.photos_verified ? 'Certifiées' : 'Certifier'}
                    </button>
                    {annonce.statut_moderation !== 'valide' && (
                      <button
                        onClick={() => handleModeration(annonce.id, 'valide')}
                        disabled={loadingId === annonce.id}
                        className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-black px-3 py-2 rounded-xl bg-emeraude text-white"
                      >
                        <Check className="w-3.5 h-3.5" /> Valider
                      </button>
                    )}
                    {annonce.statut_moderation === 'en_attente' && (
                      <button
                        onClick={() => handleModeration(annonce.id, 'rejete')}
                        disabled={loadingId === annonce.id}
                        className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-black px-3 py-2 rounded-xl bg-red-100 text-red-700"
                      >
                        <X className="w-3.5 h-3.5" /> Rejeter
                      </button>
                    )}
                    {annonce.statut_moderation === 'valide' && (
                      <button
                        onClick={() => handleModeration(annonce.id, 'suspendu')}
                        disabled={loadingId === annonce.id}
                        className="inline-flex items-center justify-center gap-1 text-xs font-bold px-3 py-2 rounded-xl bg-slate-100 text-slate-700"
                      >
                        <Ban className="w-3.5 h-3.5" /> Suspendre
                      </button>
                    )}
                    <Link
                      href={`/mes-annonces/${annonce.id}/edit`}
                      className="inline-flex items-center justify-center gap-1 text-xs font-bold px-3 py-2 rounded-xl bg-indigo-50 text-indigo-principal hover:bg-indigo-principal hover:text-white transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" /> Modifier
                    </Link>
                    <button
                      onClick={() => handleSuppressionAdmin(annonce.id)}
                      disabled={loadingId === annonce.id}
                      className="inline-flex items-center justify-center gap-1 text-xs font-bold px-3 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Supprimer
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* VUE DESKTOP EN TABLEAU */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-sable-fond/70 text-ardoise-gris text-xs uppercase tracking-wider">
                  <th className="p-4 font-bold rounded-l-xl w-10">
                    <input
                      type="checkbox"
                      checked={annoncesFiltrees.length > 0 && selectedIds.length === annoncesFiltrees.length}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded border-slate-300 text-indigo-principal focus:ring-indigo-principal"
                    />
                  </th>
                  <th className="p-4 font-bold">Maison / Annonce</th>
                  <th className="p-4 font-bold">Propriétaire</th>
                  <th className="p-4 font-bold">Prix</th>
                  <th className="p-4 font-bold">Mise en 1ère Page</th>
                  <th className="p-4 font-bold">Statut &amp; Confiance</th>
                  <th className="p-4 font-bold rounded-r-xl text-right">Modération</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {annoncesFiltrees.map((annonce) => {
                  const estSponsorise = isSponsoriseActive(annonce)
                  const telProprio = annonce.profiles?.telephone
                  const waProprio = telProprio ? normalizeSenegalPhone(telProprio).waNumber : ''

                  return (
                    <tr
                      key={annonce.id}
                      className={`hover:bg-sable-fond/40 transition-colors ${
                        loadingId === annonce.id || loadingId === 'bulk' ? 'opacity-50' : ''
                      }`}
                    >
                      <td className="p-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(annonce.id)}
                          onChange={() => toggleSelect(annonce.id)}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-principal focus:ring-indigo-principal"
                        />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 bg-safran-accent/15 rounded-xl flex items-center justify-center text-amber-700 shrink-0">
                            <Home className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-quasi-noir line-clamp-1">{annonce.titre}</p>
                            <p className="text-xs text-ardoise-gris">
                              {annonce.ville} • {annonce.type}
                            </p>
                            <Link
                              href={`/annonce/${annonce.id}`}
                              target="_blank"
                              className="text-xs font-bold text-indigo-principal inline-flex items-center gap-1 mt-0.5 hover:underline"
                            >
                              Voir l&apos;annonce <ExternalLink className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm">
                        <p className="font-bold text-quasi-noir">{annonce.profiles?.nom || 'Propriétaire'}</p>
                        {telProprio && (
                          <a href={`tel:${telProprio}`} className="text-xs text-indigo-principal font-semibold hover:underline block">
                            {telProprio}
                          </a>
                        )}
                        {proprietaires.length > 0 && (
                          <div className="mt-1.5 flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5 text-ardoise-gris shrink-0" />
                            <select
                              value={annonce.proprietaire_id || ''}
                              disabled={loadingId === annonce.id}
                              onChange={(e) => handleAttributionProprietaire(annonce.id, e.target.value)}
                              className="max-w-44 bg-sable-fond hover:bg-white border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold text-quasi-noir outline-none focus:ring-1 focus:ring-indigo-principal cursor-pointer"
                              title="Attribuer cette annonce à un autre compte propriétaire"
                            >
                              {proprietaires.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.nom || 'Utilisateur'} {p.telephone ? `(${p.telephone})` : ''}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <p className="font-black text-quasi-noir whitespace-nowrap">
                          {new Intl.NumberFormat('fr-SN').format(annonce.prix)} FCFA
                        </p>
                        <p className="text-[11px] text-ardoise-gris uppercase font-bold">{annonce.transaction}</p>
                      </td>

                      <td className="p-4">
                        <div className="space-y-1.5">
                          {estSponsorise ? (
                            <div className="inline-flex items-center gap-1.5 bg-safran-accent/20 text-quasi-noir px-2.5 py-0.5 rounded-full text-[11px] font-black">
                              <Star className="w-3 h-3 fill-safran-accent text-safran-accent" />
                              Jusqu&apos;au {new Date(annonce.sponsorise_jusqu_a!).toLocaleDateString('fr-FR')}
                            </div>
                          ) : (
                            <span className="text-xs text-ardoise-gris block">Normal</span>
                          )}

                          <div className="flex flex-wrap items-center gap-1">
                            {[7, 14, 30].map((j) => (
                              <button
                                key={j}
                                onClick={() => handleSponsoring(annonce.id, j)}
                                disabled={loadingId === annonce.id}
                                className="px-2 py-1 rounded-lg bg-safran-accent/15 hover:bg-safran-accent text-quasi-noir text-xs font-bold transition-colors"
                              >
                                +{j}j
                              </button>
                            ))}
                            {estSponsorise && (
                              <button
                                onClick={() => handleSponsoring(annonce.id, 0)}
                                disabled={loadingId === annonce.id}
                                className="px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors"
                              >
                                Retirer
                              </button>
                            )}
                          </div>

                          {estSponsorise && waProprio && (
                            <a
                              href={`https://wa.me/${waProprio}?text=${encodeURIComponent(
                                `Bonjour ${annonce.profiles?.nom || ''}, votre annonce "${annonce.titre}" est maintenant affichée en 1ère page sur TrouveTonAppart jusqu'au ${new Date(annonce.sponsorise_jusqu_a!).toLocaleDateString('fr-FR')}.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803d] hover:underline"
                            >
                              <MessageCircle className="w-3 h-3" /> Prévenir sur WhatsApp
                            </a>
                          )}
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex flex-col gap-1.5 items-start">
                          <div>
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${getModerationBadgeClass(annonce.statut_moderation)}`}
                            >
                              {annonce.statut_moderation
                                ? annonce.statut_moderation.replace('_', ' ')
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
                            className={`text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors ${
                              annonce.photos_verified
                                ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                : 'bg-sable-fond text-ardoise-gris hover:bg-slate-200/70'
                            }`}
                          >
                            <Camera className="w-3 h-3" />
                            {annonce.photos_verified ? 'Photos certifiées' : 'Certifier photos'}
                          </button>
                        </div>
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          {annonce.statut_moderation !== 'valide' && (
                            <button
                              onClick={() => handleModeration(annonce.id, 'valide')}
                              disabled={loadingId === annonce.id}
                              className="p-2 rounded-xl bg-emeraude/15 text-emeraude hover:bg-emeraude hover:text-white transition-colors"
                              title="Valider"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          )}

                          {annonce.statut_moderation === 'en_attente' && (
                            <button
                              onClick={() => handleModeration(annonce.id, 'rejete')}
                              disabled={loadingId === annonce.id}
                              className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                              title="Rejeter"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}

                          {annonce.statut_moderation === 'valide' && (
                            <button
                              onClick={() => handleModeration(annonce.id, 'suspendu')}
                              disabled={loadingId === annonce.id}
                              className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-700 hover:text-white transition-colors"
                              title="Suspendre"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          )}

                          <Link
                            href={`/mes-annonces/${annonce.id}/edit`}
                            className="p-2 rounded-xl bg-indigo-50 text-indigo-principal hover:bg-indigo-principal hover:text-white transition-colors"
                            title="Modifier l'annonce"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>

                          <button
                            onClick={() => handleSuppressionAdmin(annonce.id)}
                            disabled={loadingId === annonce.id}
                            className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                            title="Supprimer définitivement l'annonce"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Barre d'actions groupées (flottante) */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 md:left-[calc(50%+8.5rem)] bg-quasi-noir text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-4 z-50 border border-white/10">
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-principal text-xs font-black">
              {selectedIds.length}
            </span>
            <span className="text-xs sm:text-sm font-bold whitespace-nowrap">sélectionnée(s)</span>
          </div>

          <div className="h-5 w-px bg-white/20" />

          <div className="flex gap-2">
            <button
              onClick={() => handleBulkModeration('valide')}
              disabled={loadingId === 'bulk'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emeraude/20 text-emeraude hover:bg-emeraude hover:text-quasi-noir transition-colors text-xs font-black"
            >
              <Check className="w-4 h-4" /> Valider
            </button>
            <button
              onClick={() => handleBulkModeration('rejete')}
              disabled={loadingId === 'bulk'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-colors text-xs font-black"
            >
              <X className="w-4 h-4" /> Rejeter
            </button>
            <button
              onClick={() => handleBulkModeration('suspendu')}
              disabled={loadingId === 'bulk'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 text-white hover:bg-white hover:text-quasi-noir transition-colors text-xs font-black"
            >
              <Ban className="w-4 h-4" /> Suspendre
            </button>
            <button
              onClick={handleBulkDelete}
              disabled={loadingId === 'bulk'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 text-white hover:bg-red-700 transition-colors text-xs font-black cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> Supprimer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
