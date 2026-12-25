'use client'

import { useState } from 'react'
import { ClipboardCheck, Droplets, Home, KeyRound, ShieldCheck, Zap } from 'lucide-react'

type TypeEtat = 'entree' | 'sortie'
type NotePiece = 'Très bon' | 'Bon état' | 'Usage normal' | 'À réparer'

const PIECES_INITIALES = [
  'Salon / Séjour (murs, carrelage, prises)',
  'Chambres (portes, fenêtres, peinture)',
  'Cuisine (évier, robinetterie, placards)',
  "Salle(s) d'eau & Toilettes (douche, chasse)",
  'Serrures, poignées & menuiserie',
  'Balcon / Cour / Extérieur',
]

export type DocumentEtatDesLieuxProps = {
  bailId: string
  dateDebut: string
  proprietaire: {
    nom: string
    telephone?: string | null
  }
  locataire: {
    prenom: string
    nom: string
    telephone?: string | null
    cni?: string | null
  }
  bien: {
    titre: string
    nb_chambres?: number | null
    superficie?: number | null
    adresse?: string | null
    quartier?: string | null
    ville?: string | null
  }
}

export default function DocumentEtatDesLieux({
  bailId,
  proprietaire,
  locataire,
  bien,
}: DocumentEtatDesLieuxProps) {
  const [typeEtat, setTypeEtat] = useState<TypeEtat>('entree')
  const [numWoyofal, setNumWoyofal] = useState('')
  const [creditWoyofal, setCreditWoyofal] = useState('')
  const [indexEau, setIndexEau] = useState('')
  const [nbCles, setNbCles] = useState('2')
  const [notesPieces, setNotesPieces] = useState<Record<number, NotePiece>>({
    0: 'Bon état',
    1: 'Bon état',
    2: 'Bon état',
    3: 'Bon état',
    4: 'Bon état',
    5: 'Bon état',
  })
  const [remarquesPieces, setRemarquesPieces] = useState<Record<number, string>>({})

  const dateJour = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
  const refDoc = `EDL-${bailId.slice(0, 6).toUpperCase()}`
  const lieu = [bien.adresse, bien.quartier, bien.ville].filter(Boolean).join(', ') || 'Sénégal'

  return (
    <div className="space-y-4">
      {/* Sélecteur Entrée / Sortie masqué à l'impression */}
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs print:hidden">
        <span className="text-xs font-black uppercase tracking-wider text-ardoise-gris pl-2">
          Type de constat
        </span>
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-sable-fond rounded-xl border border-slate-200/80">
          <button
            type="button"
            onClick={() => setTypeEtat('entree')}
            className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
              typeEtat === 'entree'
                ? 'bg-indigo-principal text-white shadow-2xs'
                : 'text-ardoise-gris hover:text-quasi-noir'
            }`}
          >
            Entrée du locataire
          </button>
          <button
            type="button"
            onClick={() => setTypeEtat('sortie')}
            className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
              typeEtat === 'sortie'
                ? 'bg-indigo-principal text-white shadow-2xs'
                : 'text-ardoise-gris hover:text-quasi-noir'
            }`}
          >
            Sortie du locataire
          </button>
        </div>
      </div>

      {/* DOCUMENT IMPRIMABLE */}
      <div className="max-w-4xl mx-auto bg-white border border-slate-300/80 rounded-3xl shadow-xl overflow-hidden print:shadow-none print:border print:border-gray-300 print:rounded-none">
        <div className="h-2.5 w-full flex">
          <div className="flex-1 bg-[#00853F]" />
          <div className="flex-1 bg-[#FDEF42]" />
          <div className="flex-1 bg-[#E31B23]" />
        </div>

        <div className="p-6 sm:p-10 print:p-6 space-y-6 text-quasi-noir">
          {/* En-tête */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b-2 border-slate-200">
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-ardoise-gris">
                République du Sénégal • Gestion Locative
              </p>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-quasi-noir uppercase tracking-tight mt-0.5">
                État des Lieux {typeEtat === 'entree' ? "d'Entrée" : 'de Sortie'}
              </h1>
              <p className="text-xs font-bold text-indigo-principal mt-0.5">
                Réf. {refDoc} • Date : {dateJour}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-principal border border-indigo-200 px-3.5 py-2 rounded-xl font-black text-xs uppercase w-fit">
              <ClipboardCheck className="w-4 h-4" />
              Constat Contradictoire
            </div>
          </div>

          {/* Parties & Logement */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
            <div className="bg-sable-fond/80 p-3.5 rounded-2xl border border-slate-200">
              <p className="font-black uppercase text-ardoise-gris text-[10px] mb-1">
                Bailleur (Propriétaire)
              </p>
              <p className="font-black text-sm text-quasi-noir">{proprietaire.nom}</p>
              <p className="text-ardoise-gris mt-0.5">{proprietaire.telephone || '—'}</p>
            </div>

            <div className="bg-sable-fond/80 p-3.5 rounded-2xl border border-slate-200">
              <p className="font-black uppercase text-ardoise-gris text-[10px] mb-1">
                Locataire (Preneur)
              </p>
              <p className="font-black text-sm text-quasi-noir">
                {locataire.prenom} {locataire.nom}
              </p>
              <p className="text-ardoise-gris mt-0.5">{locataire.telephone || '—'}</p>
            </div>

            <div className="bg-sable-fond/80 p-3.5 rounded-2xl border border-slate-200">
              <p className="font-black uppercase text-ardoise-gris text-[10px] mb-1 flex items-center gap-1">
                <Home className="w-3 h-3 text-indigo-principal" /> Logement
              </p>
              <p className="font-black text-sm text-quasi-noir truncate">{bien.titre}</p>
              <p className="text-ardoise-gris truncate mt-0.5">{lieu}</p>
            </div>
          </div>

          {/* 1. RELEVÉ DES COMPTEURS WOYOFAL / SEN'EAU & CLÉS */}
          <div className="space-y-2.5">
            <h2 className="font-display font-black text-sm uppercase tracking-wider text-indigo-principal">
              1. Relevé des compteurs &amp; remise des clés
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 rounded-2xl border border-slate-200 bg-white">
                <label className="flex items-center gap-1.5 text-[10px] font-black uppercase text-ardoise-gris mb-1">
                  <Zap className="w-3.5 h-3.5 text-safran-accent" />
                  N° Compteur Woyofal
                </label>
                <input
                  type="text"
                  value={numWoyofal}
                  onChange={(e) => setNumWoyofal(e.target.value)}
                  placeholder="Ex: 1425 8963 014"
                  className="w-full text-sm font-black text-quasi-noir bg-sable-fond/70 print:bg-transparent px-2.5 py-1.5 rounded-lg outline-none focus:ring-2 focus:ring-indigo-principal"
                />
              </div>

              <div className="p-3 rounded-2xl border border-slate-200 bg-white">
                <label className="flex items-center gap-1.5 text-[10px] font-black uppercase text-ardoise-gris mb-1">
                  <Zap className="w-3.5 h-3.5 text-safran-accent" />
                  Solde Woyofal (kWh)
                </label>
                <input
                  type="text"
                  value={creditWoyofal}
                  onChange={(e) => setCreditWoyofal(e.target.value)}
                  placeholder="Ex: 18,5 kWh"
                  className="w-full text-sm font-black text-quasi-noir bg-sable-fond/70 print:bg-transparent px-2.5 py-1.5 rounded-lg outline-none focus:ring-2 focus:ring-indigo-principal"
                />
              </div>

              <div className="p-3 rounded-2xl border border-slate-200 bg-white">
                <label className="flex items-center gap-1.5 text-[10px] font-black uppercase text-ardoise-gris mb-1">
                  <Droplets className="w-3.5 h-3.5 text-indigo-principal" />
                  Index Eau (Sen&apos;Eau)
                </label>
                <input
                  type="text"
                  value={indexEau}
                  onChange={(e) => setIndexEau(e.target.value)}
                  placeholder="Ex: 00412 m³"
                  className="w-full text-sm font-black text-quasi-noir bg-sable-fond/70 print:bg-transparent px-2.5 py-1.5 rounded-lg outline-none focus:ring-2 focus:ring-indigo-principal"
                />
              </div>

              <div className="p-3 rounded-2xl border border-slate-200 bg-white">
                <label className="flex items-center gap-1.5 text-[10px] font-black uppercase text-ardoise-gris mb-1">
                  <KeyRound className="w-3.5 h-3.5 text-emeraude" />
                  Clés remises
                </label>
                <input
                  type="text"
                  value={nbCles}
                  onChange={(e) => setNbCles(e.target.value)}
                  placeholder="Ex: 2 trousseaux"
                  className="w-full text-sm font-black text-quasi-noir bg-sable-fond/70 print:bg-transparent px-2.5 py-1.5 rounded-lg outline-none focus:ring-2 focus:ring-indigo-principal"
                />
              </div>
            </div>
          </div>

          {/* 2. ÉTAT PIÈCE PAR PIÈCE */}
          <div className="space-y-2.5">
            <h2 className="font-display font-black text-sm uppercase tracking-wider text-indigo-principal">
              2. Constat de l&apos;état des pièces
            </h2>

            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-sable-fond text-quasi-noir uppercase text-[10px] tracking-wider">
                    <th className="p-3 font-black border-b border-slate-200">Pièce / Élément</th>
                    <th className="p-3 font-black border-b border-slate-200">État constaté</th>
                    <th className="p-3 font-black border-b border-slate-200">Observations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PIECES_INITIALES.map((piece, idx) => {
                    const currentNote = notesPieces[idx] || 'Bon état'
                    return (
                      <tr key={piece}>
                        <td className="p-3 font-bold text-quasi-noir">{piece}</td>
                        <td className="p-3">
                          {/* Sélecteur écran */}
                          <div className="flex flex-wrap gap-1 print:hidden">
                            {(['Très bon', 'Bon état', 'Usage normal', 'À réparer'] as NotePiece[]).map(
                              (n) => (
                                <button
                                  key={n}
                                  type="button"
                                  onClick={() =>
                                    setNotesPieces((prev) => ({ ...prev, [idx]: n }))
                                  }
                                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                                    currentNote === n
                                      ? n === 'À réparer'
                                        ? 'bg-red-600 text-white border-red-600'
                                        : 'bg-indigo-principal text-white border-indigo-principal'
                                      : 'bg-sable-fond text-ardoise-gris border-slate-200 hover:text-quasi-noir'
                                  }`}
                                >
                                  {n}
                                </button>
                              )
                            )}
                          </div>
                          {/* Valeur imprimée */}
                          <span className="hidden print:inline font-black text-quasi-noir">
                            {currentNote}
                          </span>
                        </td>
                        <td className="p-3">
                          <input
                            type="text"
                            value={remarquesPieces[idx] || ''}
                            onChange={(e) =>
                              setRemarquesPieces((prev) => ({ ...prev, [idx]: e.target.value }))
                            }
                            placeholder="RAS"
                            className="w-full bg-sable-fond/60 print:bg-transparent px-2.5 py-1 rounded-lg text-xs text-quasi-noir outline-none focus:ring-1 focus:ring-indigo-principal"
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. SIGNATURES */}
          <div className="pt-4 border-t-2 border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-ardoise-gris">
              <p className="font-semibold text-quasi-noir">
                Établi contradictoirement à <strong>{bien.ville || 'Dakar'}</strong>, le{' '}
                <strong>{dateJour}</strong>.
              </p>
              <span className="inline-flex items-center gap-1.5 text-emeraude font-bold">
                <ShieldCheck className="w-4 h-4" /> TrouveTonAppart Sénégal
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="border border-dashed border-slate-300 rounded-2xl p-4 min-h-28 flex flex-col justify-between">
                <p className="text-[11px] font-black uppercase tracking-wider text-quasi-noir">
                  Signature du Bailleur
                </p>
                <p className="text-xs font-bold text-quasi-noir pt-8">{proprietaire.nom}</p>
              </div>

              <div className="border border-dashed border-slate-300 rounded-2xl p-4 min-h-28 flex flex-col justify-between">
                <p className="text-[11px] font-black uppercase tracking-wider text-quasi-noir">
                  Signature du Locataire
                </p>
                <p className="text-xs font-bold text-quasi-noir pt-8">
                  {locataire.prenom} {locataire.nom}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
