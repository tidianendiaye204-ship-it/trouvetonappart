import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Sparkles, CheckCircle2, BedDouble, Maximize2, ArrowUpRight } from 'lucide-react'

import { Bien } from '@/types'
import BoutonFavori from './BoutonFavori'
import StatutBienBadge from './StatutBienBadge'
import { getFallbackImageForType } from '@/lib/data/demoBiens'

export default function CarteAnnonce({ bien }: { bien: Bien }) {
  const estSponsorise = bien.sponsorise_jusqu_a ? new Date(bien.sponsorise_jusqu_a) > new Date() : false

  const getTypeLabel = (type: string) => {
    if (type === 'appartement') return 'Appartement / Studio'
    if (type === 'maison') return 'Maison / Villa'
    if (type === 'terrain') return 'Terrain'
    return type
  }

  return (
    <div
      className={`flex flex-col h-full rounded-3xl overflow-hidden hover:shadow-(--shadow-premium-hover) hover:-translate-y-1.5 transition-all duration-400 ease-out group relative bg-white ${
        estSponsorise
          ? 'ring-2 ring-safran-accent shadow-lg shadow-safran-accent/15'
          : 'border border-slate-200/80 shadow-(--shadow-premium)'
      }`}
    >
      <Link href={`/annonce/${bien.id}`} className="absolute inset-0 z-10" title={bien.titre}>
        <span className="sr-only">Voir l&apos;annonce {bien.titre}</span>
      </Link>

      {/* Zone Photo */}
      <div className="relative aspect-16/11 w-full bg-sable-fond overflow-hidden">
        <Image
          src={bien.image_principale || getFallbackImageForType(bien.type)}
          alt={bien.titre}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />

        {/* Dégradé cinématique */}
        <div className="absolute inset-0 bg-linear-to-b from-quasi-noir/35 via-transparent to-quasi-noir/70 pointer-events-none" />

        {/* Badges du haut */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5 z-10 pr-10">
          {estSponsorise && (
            <span className="bg-safran-accent text-quasi-noir px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md flex items-center gap-1 animate-pulse-gold">
              <Sparkles className="w-3 h-3" /> En 1ère page
            </span>
          )}
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider shadow-sm ${
              bien.transaction === 'location'
                ? 'bg-indigo-principal text-white'
                : 'bg-white text-quasi-noir'
            }`}
          >
            {bien.transaction === 'location' ? 'À Louer' : 'À Vendre'}
          </span>
          {bien.est_exemple && (
            <span className="bg-white/92 backdrop-blur-md text-indigo-principal px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-xs">
              Exemple
            </span>
          )}
        </div>

        {/* Bouton Favori */}
        <div className="absolute top-3.5 right-3.5 z-20">
          <BoutonFavori bienId={bien.id} />
        </div>

        {/* Badges du bas sur l'image */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex justify-between items-end gap-2">
          <div className="flex gap-1.5 flex-wrap">
            <StatutBienBadge statut={bien.statut} />
            <span className="glass-dark text-white px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-xs">
              {getTypeLabel(bien.type)}
            </span>
          </div>
          {(bien as any).profiles?.is_verified && (
            <div
              className="bg-emeraude text-white px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 text-[10px] font-black shrink-0"
              title="Propriétaire vérifié"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Vérifié
            </div>
          )}
        </div>
      </div>

      {/* Contenu de la carte */}
      <div className="p-5 flex-1 flex flex-col">
        <h3
          className="font-display font-extrabold text-quasi-noir group-hover:text-indigo-principal transition-colors text-lg leading-snug line-clamp-1 mb-1.5"
          title={bien.titre}
        >
          {bien.titre}
        </h3>

        <p className="text-xs sm:text-sm text-ardoise-gris mb-4 flex items-center gap-1.5 line-clamp-1 font-semibold">
          <MapPin className="w-4 h-4 shrink-0 text-safran-accent" />
          <span>
            {bien.quartier ? `${bien.quartier}, ` : ''}
            {bien.ville ?? 'Sénégal'}
          </span>
        </p>

        {/* Caractéristiques rapides (Chambres / Surface) */}
        {(bien.nb_chambres || bien.superficie) && (
          <div className="flex items-center gap-4 text-xs font-bold text-quasi-noir/85 mb-4 py-2 px-3 bg-sable-fond rounded-xl border border-slate-200/60">
            {bien.nb_chambres ? (
              <span className="flex items-center gap-1.5">
                <BedDouble className="w-4 h-4 text-indigo-principal" />
                {bien.nb_chambres} chambre{bien.nb_chambres > 1 ? 's' : ''}
              </span>
            ) : null}
            {bien.superficie ? (
              <span className="flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-indigo-principal" />
                {bien.superficie} m²
              </span>
            ) : null}
          </div>
        )}

        {/* Pied de carte : Prix en FCFA + Bouton animé */}
        <div className="flex items-end justify-between pt-3.5 border-t border-slate-100 mt-auto">
          <div>
            <p className="text-[10px] text-ardoise-gris uppercase font-bold tracking-wider mb-0.5">
              {bien.transaction === 'location' ? 'Loyer mensuel' : 'Prix de vente'}
            </p>
            <p className="font-display font-black text-indigo-principal text-xl sm:text-2xl tracking-tight">
              {bien.prix.toLocaleString('fr-FR')}{' '}
              <span className="text-xs font-black text-quasi-noir">FCFA</span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-black text-indigo-principal bg-indigo-50 px-3.5 py-2 rounded-xl group-hover:bg-indigo-principal group-hover:text-white transition-all duration-300">
            Découvrir{' '}
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </span>
        </div>
      </div>
    </div>
  )
}
