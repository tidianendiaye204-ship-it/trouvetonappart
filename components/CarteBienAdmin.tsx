import Link from 'next/link'
import Image from 'next/image'
import { Edit, ExternalLink, Home, Phone, Star } from 'lucide-react'
import BoutonSupprimerBien from './BoutonSupprimerBien'
import BoutonPartageStatutProprio from './BoutonPartageStatutProprio'
import SelecteurStatutRapideBien from './SelecteurStatutRapideBien'
import { Bien } from '@/types'

export default function CarteBienAdmin({ bien }: { bien: Bien }) {
    const estSponsorise = bien.sponsorise_jusqu_a ? new Date(bien.sponsorise_jusqu_a) > new Date() : false;

    return (
        <div className="flex flex-col rounded-3xl border border-ardoise-gris/20 bg-white overflow-hidden hover:shadow-xl hover:border-indigo-principal/30 transition-all duration-300 group">
            {/* Image & Status Badge */}
            <div className="relative h-48 w-full bg-sable-fond">
                {bien.image_principale ? (
                    <Image
                        src={bien.image_principale}
                        alt={bien.titre}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex flex-col gap-2 h-full items-center justify-center text-ardoise-gris/50">
                        <Home className="w-8 h-8" />
                        <span className="text-sm font-medium">Pas de photo</span>
                    </div>
                )}

                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-60"></div>

                {/* Status Badge */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
                    <span className={`px-3 py-1.5 text-xs font-bold rounded-full shadow-sm backdrop-blur-md ${bien.publie ? 'bg-emeraude/95 text-white' : 'bg-safran-accent/95 text-quasi-noir'}`}>
                        {bien.publie ? 'Visible sur le site' : 'Caché (Brouillon)'}
                    </span>
                    {bien.statut === 'vendu' && (
                        <span className="px-3 py-1.5 text-xs font-bold rounded-full shadow-sm backdrop-blur-md bg-indigo-principal/95 text-white">
                            Déjà Vendu
                        </span>
                    )}
                    {bien.statut === 'loue' && (
                        <span className="px-3 py-1.5 text-xs font-bold rounded-full shadow-sm backdrop-blur-md bg-indigo-principal/95 text-white">
                            Déjà Loué
                        </span>
                    )}
                    {bien.statut === 'reserve' && (
                        <span className="px-3 py-1.5 text-xs font-bold rounded-full shadow-sm backdrop-blur-md bg-safran-accent/95 text-quasi-noir">
                            Réservé
                        </span>
                    )}
                </div>

                {/* Price (bottom left over image) */}
                <div className="absolute bottom-4 left-4">
                    <span className="bg-white text-quasi-noir px-3.5 py-1.5 rounded-full text-sm font-black shadow-md">
                        {bien.prix.toLocaleString('fr-FR')} FCFA
                        {bien.transaction === 'location' && <span className="text-xs font-medium text-ardoise-gris"> /mois</span>}
                    </span>
                </div>
            </div>

            {/* Content & Actions */}
            <div className="p-5 flex-1 flex flex-col">
                <div className="mb-3">
                    <h3 className="font-display font-bold text-quasi-noir text-lg line-clamp-1 mb-1">{bien.titre}</h3>
                    <p className="text-sm text-ardoise-gris flex items-center gap-1.5">
                        <span className="inline-block w-2 h-2 rounded-full bg-indigo-principal"></span>
                        {bien.quartier ? `${bien.quartier}, ` : ''}{bien.ville ?? 'Sénégal'}
                    </p>
                </div>

                {/* Changement rapide Disponible / Réservé / Déjà Loué en 1 clic */}
                <SelecteurStatutRapideBien
                    bienId={bien.id}
                    statutInitial={bien.statut}
                    transaction={bien.transaction}
                />

                {/* Admin Actions */}
                <div className="flex gap-2 pt-4 border-t border-ardoise-gris/10 mt-auto">
                    <Link
                        href={`/mes-annonces/${bien.id}/edit`}
                        className="flex-1 flex items-center justify-center gap-2 bg-indigo-principal/10 hover:bg-indigo-principal text-indigo-principal hover:text-white rounded-xl py-2.5 text-sm font-bold transition-colors"
                    >
                        <Edit className="w-4 h-4" />
                        Modifier
                    </Link>

                    <Link
                        href={`/annonce/${bien.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center px-3 py-2.5 bg-sable-fond hover:bg-ardoise-gris/15 text-quasi-noir rounded-xl text-xs font-bold gap-1.5 transition-colors"
                        title="Voir l'annonce publique"
                    >
                        <ExternalLink className="w-4 h-4" />
                        Voir
                    </Link>

                    <BoutonSupprimerBien id={bien.id} />
                </div>

                {/* Partage Statut WhatsApp / Diffusion en 1 clic */}
                <BoutonPartageStatutProprio bien={bien} />

                {/* Contact Direct */}
                {(bien.telephone || bien.whatsapp) && (
                    <div className="flex gap-2 pt-3 mt-3 border-t border-ardoise-gris/10">
                        {bien.telephone && (
                            <a href={`tel:${bien.telephone}`} className="flex-1 flex items-center justify-center gap-1.5 bg-sable-fond hover:bg-indigo-50 text-quasi-noir rounded-xl py-2 text-xs font-bold transition-all">
                                <Phone className="w-3.5 h-3.5 text-indigo-principal" /> {bien.telephone}
                            </a>
                        )}
                    </div>
                )}

                {/* Sponsoring Section */}
                <div className="mt-3 pt-3 border-t border-ardoise-gris/10">
                    {estSponsorise ? (
                        <div className="flex items-center justify-between text-sm bg-safran-accent/10 px-3 py-2 rounded-xl">
                            <span className="font-bold text-quasi-noir flex items-center gap-1.5 text-xs">
                                <Star className="w-3.5 h-3.5 fill-safran-accent text-safran-accent" />
                                Annonce mise en avant
                            </span>
                            <span className="text-[11px] font-medium text-ardoise-gris">Jusqu&apos;au {new Date(bien.sponsorise_jusqu_a!).toLocaleDateString('fr-FR')}</span>
                        </div>
                    ) : (
                        <Link
                            href={`/mes-annonces/${bien.id}/sponsoriser`}
                            className="w-full flex items-center justify-center gap-2 bg-safran-accent/90 hover:bg-safran-accent text-quasi-noir rounded-xl py-2.5 text-xs font-bold shadow-sm transition-all"
                        >
                            <Star className="w-3.5 h-3.5" />
                            Afficher en 1ère page (Booster)
                        </Link>
                    )}
                </div>
            </div>
        </div>
    )
}
