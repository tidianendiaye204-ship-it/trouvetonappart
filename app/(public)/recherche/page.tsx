import { SlidersHorizontal, ArrowUpDown, Search, RotateCcw } from 'lucide-react'
import { searchBiensPubliques } from '@/lib/services/bien.service'
import RechercheClient from '@/components/RechercheClient'
import BoutonAlerte from '@/components/BoutonAlerte'

type Recherche = {
  type?: string
  transaction?: string
  ville?: string
  prix_min?: string
  prix_max?: string
  tri?: string
  nb_chambres?: string
}

const TRI_LABELS: Record<string, string> = {
  recent: 'Plus récent',
  prix_asc: 'Prix croissant',
  prix_desc: 'Prix décroissant',
  superficie: 'Superficie',
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<Recherche> }): Promise<import('next').Metadata> {
  const { type, transaction, ville } = await searchParams

  const typeLabel = type ? type.charAt(0).toUpperCase() + type.slice(1) : 'Biens immobiliers'
  const transacLabel = transaction === 'location' ? 'à louer' : transaction === 'vente' ? 'à vendre' : 'à louer ou à vendre'
  const villeLabel = ville ? ` à ${ville}` : ' au Sénégal'

  const title = `${typeLabel} ${transacLabel}${villeLabel} | TrouveTonAppart`
  const description = `Parcourez nos annonces de ${type || 'biens'} ${transacLabel}${villeLabel}. Trouvez le bien idéal au meilleur prix sur TrouveTonAppartement.sn.`

  return {
    title,
    description,
    alternates: {
      canonical: '/recherche',
    },
  }
}

export default async function RecherchePage({
  searchParams,
}: {
  searchParams: Promise<Recherche>
}) {
  const { type, transaction, ville, prix_min, prix_max, tri, nb_chambres } = await searchParams

  const biensAffiches = await searchBiensPubliques({
    type,
    transaction,
    ville,
    prix_min,
    prix_max,
    tri,
    nb_chambres,
  })

  // Affichage du résumé des filtres actifs
  const filtresActifs = [
    type && `Type : ${type}`,
    transaction && (transaction === 'location' ? 'À Louer' : 'À Vendre'),
    ville && `Zone : ${ville}`,
    nb_chambres && `${nb_chambres}+ Chambres`,
    prix_min && `Min : ${Number(prix_min).toLocaleString('fr-FR')} FCFA`,
    prix_max && `Max : ${Number(prix_max).toLocaleString('fr-FR')} FCFA`,
    tri && tri !== 'recent' ? `Tri : ${TRI_LABELS[tri] ?? tri}` : undefined,
  ].filter((f): f is string => typeof f === 'string' && f.trim().length > 0)

  return (
    <div className="flex flex-col lg:h-[calc(100vh-5.25rem)] min-h-screen mt-20 sm:mt-21 bg-sable-fond">
      {/* ── Barre de filtres modernisée ── */}
      <div className="shrink-0 px-4 py-3 border-b border-slate-200/80 bg-white shadow-2xs">
        <form className="max-w-7xl mx-auto flex flex-col gap-2.5" method="get">
          {/* Ligne 1 : type / transaction / ville / rechercher */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <select
              name="type"
              defaultValue={type ?? ''}
              className="sm:col-span-3 bg-sable-fond border border-slate-200/80 rounded-xl px-3.5 py-2.5 font-bold outline-none text-quasi-noir focus:border-indigo-principal focus:bg-white transition-colors cursor-pointer text-sm"
            >
              <option value="">Tous les types de biens</option>
              <option value="appartement">Appartement / Chambre / Studio</option>
              <option value="maison">Maison / Villa</option>
              <option value="terrain">Terrain</option>
            </select>

            <select
              name="transaction"
              defaultValue={transaction ?? ''}
              className="sm:col-span-3 bg-sable-fond border border-slate-200/80 rounded-xl px-3.5 py-2.5 font-bold outline-none text-quasi-noir focus:border-indigo-principal focus:bg-white transition-colors cursor-pointer text-sm"
            >
              <option value="">Louer ou Acheter</option>
              <option value="location">À Louer (Location)</option>
              <option value="vente">À Acheter (Vente)</option>
            </select>

            <input
              name="ville"
              defaultValue={ville ?? ''}
              placeholder="Ville ou quartier (ex: Dakar, Keur Massar, Thiès...)"
              className="sm:col-span-4 bg-sable-fond border border-slate-200/80 rounded-xl px-3.5 py-2.5 font-semibold outline-none text-quasi-noir placeholder-ardoise-gris/60 focus:border-indigo-principal focus:bg-white transition-colors text-sm"
            />

            <button
              type="submit"
              className="sm:col-span-2 rounded-xl bg-indigo-principal hover:bg-indigo-800 text-white px-5 py-2.5 font-black transition-all active:scale-95 flex items-center justify-center gap-2 text-sm cursor-pointer shadow-sm"
            >
              <Search className="w-4 h-4 text-safran-accent" />
              <span>Filtrer</span>
            </button>
          </div>

          {/* Ligne 2 : budget + chambres + tri */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-sable-fond border border-slate-200/70 rounded-xl px-3 py-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-principal shrink-0" />
                <span className="text-xs font-black text-quasi-noir uppercase">Budget :</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  name="prix_min"
                  defaultValue={prix_min ?? ''}
                  placeholder="Min FCFA"
                  className="w-24 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-quasi-noir outline-none focus:border-indigo-principal"
                />
                <span className="text-ardoise-gris text-xs font-bold">–</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  name="prix_max"
                  defaultValue={prix_max ?? ''}
                  placeholder="Max FCFA"
                  className="w-24 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-quasi-noir outline-none focus:border-indigo-principal"
                />
              </div>

              {/* Chambres */}
              <div className="flex items-center gap-1.5 bg-sable-fond border border-slate-200/70 rounded-xl px-3 py-1.5">
                <span className="text-xs font-black text-quasi-noir uppercase">Chambres :</span>
                <select
                  name="nb_chambres"
                  defaultValue={nb_chambres ?? ''}
                  className="bg-transparent text-xs font-bold text-quasi-noir outline-none cursor-pointer"
                >
                  <option value="">Toutes</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>
              </div>

              {/* Tri */}
              <div className="flex items-center gap-1.5 bg-sable-fond border border-slate-200/70 rounded-xl px-3 py-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-indigo-principal shrink-0" />
                <select
                  name="tri"
                  defaultValue={tri ?? 'recent'}
                  className="bg-transparent text-xs font-bold text-quasi-noir outline-none cursor-pointer"
                >
                  <option value="recent">Plus récent</option>
                  <option value="prix_asc">Prix croissant ↑</option>
                  <option value="prix_desc">Prix décroissant ↓</option>
                  <option value="superficie">Superficie</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="lg:hidden">
                <BoutonAlerte />
              </div>
              {filtresActifs.length > 0 && (
                <a
                  href="/recherche"
                  className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-bold px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Réinitialiser ({filtresActifs.length})
                </a>
              )}
            </div>
          </div>

          {/* Tags filtres actifs */}
          {filtresActifs.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {filtresActifs.map((f) => (
                <span
                  key={f}
                  className="bg-indigo-50 text-indigo-principal text-xs font-bold px-3 py-0.5 rounded-full border border-indigo-200"
                >
                  {f}
                </span>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* ── Zone liste + carte (Client Component avec bascule mobile) ── */}
      <RechercheClient biens={biensAffiches} />
    </div>
  )
}
