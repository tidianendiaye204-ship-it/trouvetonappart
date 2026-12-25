'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Building2,
  CheckCircle2,
  Home,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  PlusCircle,
  Send,
  Trash2,
  User,
} from 'lucide-react'
import {
  DemandeRecherchePublique,
  publierDemandeRecherche,
  supprimerDemandeRechercheAdmin,
} from '@/app/actions/recherches'
import { normalizeSenegalPhone } from '@/lib/utils/phone'
import type { Transaction, TypeBien } from '@/types'

const INPUT_CLASS =
  'w-full px-4 py-3 rounded-2xl bg-sable-fond/80 border border-slate-200/90 text-quasi-noir text-sm font-semibold placeholder:text-ardoise-gris/50 placeholder:font-normal outline-none transition-all focus:bg-white focus:border-indigo-principal focus:ring-4 focus:ring-indigo-principal/10'

const LABEL_CLASS = 'block text-[11px] font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5'

export default function MurRecherchesClient({
  initialDemandes,
  estConnecte,
  estAdmin,
}: {
  initialDemandes: DemandeRecherchePublique[]
  estConnecte: boolean
  estAdmin: boolean
}) {
  const router = useRouter()
  const [demandes, setDemandes] = useState(initialDemandes)
  const [transaction, setTransaction] = useState<Transaction>('location')
  const [typeBien, setTypeBien] = useState<TypeBien>('appartement')
  const [filtreType, setFiltreType] = useState<'tous' | 'location' | 'vente'>('tous')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const demandesAffichees = demandes.filter((d) =>
    filtreType === 'tous' ? true : d.transaction === filtreType
  )

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    const form = e.currentTarget
    const formData = new FormData(form)
    formData.set('transaction', transaction)
    formData.set('typeBien', typeBien)

    const res = await publierDemandeRecherche(formData)
    setSubmitting(false)

    if (!res.success) {
      setError(res.error || 'Une erreur est survenue.')
      return
    }

    form.reset()
    setSuccess(true)
    router.refresh()
  }

  const handleDeleteAdmin = async (id: string) => {
    if (!confirm('Supprimer cette demande de recherche ?')) return
    const res = await supprimerDemandeRechercheAdmin(id)
    if (res.success) {
      setDemandes((prev) => prev.filter((d) => d.id !== id))
      router.refresh()
    } else {
      alert(res.error || 'Suppression impossible.')
    }
  }

  const labelType = (t: TypeBien) =>
    t === 'maison' ? 'Maison / Villa' : t === 'terrain' ? 'Terrain' : 'Appartement / Studio'

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* COLONNE GAUCHE : FORMULAIRE ULTRA-COURT */}
      <div id="publier" className="lg:col-span-5 lg:sticky lg:top-24">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg p-6 sm:p-7 space-y-4">
          <div>
            <span className="inline-block bg-indigo-50 text-indigo-principal text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full mb-2">
              Gratuit • Sans inscription
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-black text-quasi-noir">
              Publier ce que je cherche
            </h2>
            <p className="text-xs text-ardoise-gris mt-0.5">
              Votre numéro n&apos;est visible que par les propriétaires inscrits.
            </p>
          </div>

          {success ? (
            <div className="bg-emeraude/10 border border-emeraude/25 rounded-2xl p-5 text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-emeraude mx-auto" />
              <p className="font-display font-black text-quasi-noir text-base">
                Votre recherche est en ligne
              </p>
              <p className="text-xs text-ardoise-gris">
                Les propriétaires ayant un bien correspondant pourront vous contacter sur WhatsApp.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSuccess(false)
                  window.location.reload()
                }}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black text-quasi-noir cursor-pointer"
              >
                Actualiser la liste
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Opération */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-sable-fond rounded-2xl border border-slate-200/80">
                {(
                  [
                    { id: 'location', label: 'Je veux louer' },
                    { id: 'vente', label: 'Je veux acheter' },
                  ] as { id: Transaction; label: string }[]
                ).map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => setTransaction(op.id)}
                    className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      transaction === op.id
                        ? 'bg-indigo-principal text-white shadow-2xs'
                        : 'text-ardoise-gris hover:text-quasi-noir'
                    }`}
                  >
                    {op.label}
                  </button>
                ))}
              </div>

              {/* Catégorie */}
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'appartement', label: 'Appart', icon: Building2 },
                    { id: 'maison', label: 'Maison', icon: Home },
                    { id: 'terrain', label: 'Terrain', icon: MapPin },
                  ] as { id: TypeBien; label: string; icon: typeof Home }[]
                ).map((cat) => {
                  const Icon = cat.icon
                  const active = typeBien === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setTypeBien(cat.id)}
                      className={`py-2 px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                        active
                          ? 'bg-quasi-noir text-white border-quasi-noir'
                          : 'bg-sable-fond/80 text-quasi-noir border-slate-200/80 hover:bg-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      {cat.label}
                    </button>
                  )
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Prénom *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      name="prenomNom"
                      required
                      placeholder="Aissatou"
                      className={`${INPUT_CLASS} pl-10`}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>WhatsApp *</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      name="telephone"
                      type="tel"
                      required
                      placeholder="77 123 45 67"
                      className={`${INPUT_CLASS} pl-10`}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Quartier ou ville souhaitée *</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-indigo-principal absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    name="zone"
                    required
                    placeholder="Ex: Sacré-Cœur, Keur Massar, Thiès..."
                    className={`${INPUT_CLASS} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>
                  {transaction === 'location' ? 'Budget loyer max *' : 'Budget achat max *'}
                </label>
                <div className="relative">
                  <input
                    name="budgetMax"
                    type="number"
                    min={10000}
                    required
                    placeholder={transaction === 'location' ? '125000' : '15000000'}
                    className={`${INPUT_CLASS} pr-16 font-black`}
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-indigo-principal bg-indigo-50 px-2 py-0.5 rounded-md pointer-events-none">
                    FCFA
                  </span>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Précision (optionnel)</label>
                <input
                  name="precision"
                  placeholder="Ex: 2 chambres + salon, Woyofal individuel..."
                  className={INPUT_CLASS}
                />
              </div>

              {error && (
                <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-100 p-3 rounded-xl">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-shimmer w-full rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white py-3.5 px-4 text-sm font-black shadow-lg shadow-indigo-principal/20 flex items-center justify-center gap-2 transition-all disabled:opacity-70 cursor-pointer"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {submitting ? 'Publication...' : 'Publier ma recherche'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* COLONNE DROITE : LISTE DES DEMANDES ACTIVES */}
      <div className="lg:col-span-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'tous', label: 'Toutes' },
                { id: 'location', label: 'Locations' },
                { id: 'vente', label: 'Achats' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFiltreType(f.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                  filtreType === f.id
                    ? 'bg-quasi-noir text-white'
                    : 'bg-sable-fond text-ardoise-gris hover:text-quasi-noir'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {!estConnecte && (
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-principal hover:underline"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Propriétaire : créer un compte gratuit
            </Link>
          )}
        </div>

        <div className="space-y-3.5">
          {demandesAffichees.map((demande) => {
            const waNumber = demande.telephoneComplet
              ? normalizeSenegalPhone(demande.telephoneComplet).waNumber
              : ''
            const waText = encodeURIComponent(
              `Bonjour ${demande.prenomNom}, j'ai vu votre recherche (${labelType(
                demande.typeBien
              )} à ${demande.zone}, budget ${demande.budgetMax.toLocaleString(
                'fr-FR'
              )} FCFA) sur TrouveTonAppart Sénégal. J'ai un bien disponible qui peut vous intéresser.`
            )

            return (
              <div
                key={demande.id}
                className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-2xs hover:border-indigo-principal/30 transition-all space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-indigo-principal text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                        {demande.transaction === 'location' ? 'Cherche à louer' : 'Cherche à acheter'}
                      </span>
                      <span className="bg-sable-fond border border-slate-200 text-quasi-noir text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                        {labelType(demande.typeBien)}
                      </span>
                      {demande.estExemple && (
                        <span className="text-[10px] font-bold text-ardoise-gris">
                          Demande type
                        </span>
                      )}
                    </div>

                    <h3 className="font-display font-black text-quasi-noir text-lg flex items-center gap-1.5 pt-0.5">
                      <MapPin className="w-4 h-4 text-safran-accent shrink-0" />
                      {demande.zone}
                    </h3>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-[10px] font-black uppercase tracking-wider text-ardoise-gris">
                      Budget max
                    </p>
                    <p className="font-display font-black text-indigo-principal text-xl">
                      {demande.budgetMax.toLocaleString('fr-FR')} FCFA
                      {demande.transaction === 'location' && (
                        <span className="text-xs font-bold text-ardoise-gris"> /mois</span>
                      )}
                    </p>
                  </div>
                </div>

                {demande.precision && (
                  <p className="text-xs sm:text-sm text-quasi-noir/80 bg-sable-fond/70 px-3.5 py-2.5 rounded-xl border border-slate-100">
                    {demande.precision}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-xs text-ardoise-gris font-semibold">
                    <span className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-principal font-black flex items-center justify-center uppercase">
                      {demande.prenomNom.charAt(0)}
                    </span>
                    <span className="font-bold text-quasi-noir">{demande.prenomNom}</span>
                    <span>•</span>
                    <span>
                      {estConnecte && demande.telephoneComplet
                        ? normalizeSenegalPhone(demande.telephoneComplet).display
                        : demande.telephoneMasque}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {estAdmin && !demande.estExemple && (
                      <button
                        type="button"
                        onClick={() => handleDeleteAdmin(demande.id)}
                        className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                        title="Supprimer cette demande"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    {demande.estExemple ? (
                      <Link
                        href="/mes-annonces/nouveau"
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-principal text-indigo-principal hover:text-white text-xs font-black transition-colors"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        Publier un bien dans cette zone
                      </Link>
                    ) : estConnecte && waNumber ? (
                      <a
                        href={`https://wa.me/${waNumber}?text=${waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-black shadow-2xs transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Proposer mon bien sur WhatsApp
                      </a>
                    ) : (
                      <Link
                        href="/login"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-quasi-noir hover:bg-indigo-principal text-white text-xs font-black transition-colors"
                      >
                        <Lock className="w-3.5 h-3.5 text-safran-accent" />
                        Connexion propriétaire pour contacter
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
