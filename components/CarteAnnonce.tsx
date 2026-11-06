import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Home, Sparkles, CheckCircle2, BedDouble, Maximize2 } from 'lucide-react'

import { Bien } from '@/types'
import BoutonFavori from './BoutonFavori'
import StatutBienBadge from './StatutBienBadge'

export default function CarteAnnonce({ bien }: { bien: Bien }) {
    const estSponsorise = bien.sponsorise_jusqu_a ? new Date(bien.sponsorise_jusqu_a) > new Date() : false;

    const getTypeLabel = (type: string) => {
        if (type === 'appartement') return 'Appartement / Studio'
        if (type === 'maison') return 'Maison / Villa'
        if (type === 'terrain') return 'Terrain'
        return type
    }

    return (
        <div
            className={`block rounded-3xl overflow-hidden hover:shadow-(--shadow-premium-hover) hover:-translate-y-1 transition-all duration-500 group relative bg-white ${estSponsorise ? 'ring-2 ring-safran-accent shadow-(--shadow-premium)' : 'shadow-(--shadow-premium) ring-1 ring-black/5'}`}
        >
            <Link href={`/annonce/${bien.id}`} className="absolute inset-0 z-10" title={bien.titre}>
                <span className="sr-only">Voir l&apos;annonce</span>
            </Link>
            <div className="relative aspect-4/3 w-full bg-sable-fond overflow-hidden">
                {bien.image_principale ? (
                    <Image
                        src={bien.image_principale}
                        alt={bien.titre}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                ) : (
                    <div className="absolute inset-0 bg-linear-to-br from-sable-fond to-ardoise-gris/10 flex flex-col items-center justify-center text-ardoise-gris/40">
                        <Home className="w-12 h-12 mb-3 opacity-50" />
                        <span className="text-sm font-bold uppercase tracking-widest">Pas de photo</span>
                    </div>
                )}
                
                {/* Gradient de fond subtil */}
                <div className="absolute inset-0 bg-linear-to-b from-black/30 via-transparent to-black/55 pointer-events-none" />
                
                {/* Badges du haut */}
                <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                    {estSponsorise && (
                        <span className="bg-safran-accent text-quasi-noir px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-md flex items-center gap-1.5 w-fit">
                            <Sparkles className="w-3 h-3" /> En vedette
                        </span>
                    )}
                    <span className="glass text-quasi-noir px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-sm w-fit">
                        {bien.transaction === 'location' ? 'À Louer' : 'À Vendre'}
                    </span>
                </div>

                <div className="absolute top-4 right-4 z-20">
                    <BoutonFavori bienId={bien.id} />
                </div>
                
                <div className="absolute bottom-4 left-4 right-4 z-10 flex justify-between items-end">
                    <div className="flex gap-2 flex-wrap">
                        <StatutBienBadge statut={bien.statut} />
                        <span className="glass-dark text-white px-3 py-1 rounded-full text-xs font-medium shadow-sm">
                            {getTypeLabel(bien.type)}
                        </span>
                    </div>
                    {(bien as any).profiles?.is_verified && (
                        <div className="bg-emeraude text-white px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1 text-[10px] font-bold" title="Propriétaire vérifié">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Vérifié
                        </div>
                    )}
                </div>
            </div>

            <div className="p-5">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                    <p className="font-display font-bold text-quasi-noir text-lg line-clamp-1 flex-1 tracking-tight" title={bien.titre}>
                        {bien.titre}
                    </p>
                </div>
                
                <p className="text-sm text-ardoise-gris mb-4 flex items-center gap-1.5 line-clamp-1 font-medium">
                    <MapPin className="w-4 h-4 shrink-0 text-indigo-principal" />
                    {bien.quartier ? `${bien.quartier}, ` : ''}{bien.ville ?? 'Sénégal'}
                </p>

                {/* Caractéristiques rapides (Chambres / Surface) */}
                {(bien.nb_chambres || bien.superficie) && (
                    <div className="flex items-center gap-4 text-xs font-bold text-quasi-noir/80 mb-4 py-2 px-3 bg-sable-fond rounded-xl">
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
                
                <div className="flex items-end justify-between pt-3 border-t border-ardoise-gris/10 mt-auto">
                    <div>
                        <p className="text-[11px] text-ardoise-gris uppercase font-bold tracking-wider mb-0.5">
                            {bien.transaction === 'location' ? 'Loyer par mois' : 'Prix de vente'}
                        </p>
                        <p className="font-display font-black text-indigo-principal text-2xl tracking-tight">
                            {bien.prix.toLocaleString('fr-FR')} <span className="text-sm font-bold text-quasi-noir">FCFA</span>
                        </p>
                    </div>
                    <span className="text-xs font-bold text-indigo-principal bg-indigo-50 px-3 py-1.5 rounded-xl group-hover:bg-indigo-principal group-hover:text-white transition-colors">
                        Voir les détails
                    </span>
                </div>
            </div>
        </div>
    )
}
