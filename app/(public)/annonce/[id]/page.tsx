import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import FormulaireContact from '@/components/FormulaireContact'
import BoutonSignaler from '@/components/BoutonSignaler'
import BoutonPartagerNatif from '@/components/BoutonPartagerNatif'
import ContactButtons from '@/components/ContactButtons'
import { MapPin, BedDouble, Maximize2, Home, ArrowLeft, Shield, ShieldAlert, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react'
import BadgeConfiance from '@/components/BadgeConfiance'
import StatutBienBadge from '@/components/StatutBienBadge'
import { calculerScoreConfiance } from '@/lib/utils/trustScore'

function raccourcirAdresse(adresseComplete: string): string {
  if (!adresseComplete) return ''
  return adresseComplete.split(',').slice(0, 2).join(',').trim()
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()

  const { data: bien } = await supabase
    .from('biens')
    .select('id, titre, description, prix, type, transaction, ville, quartier, latitude, longitude, created_at, statut, biens_images(url, ordre)')
    .eq('id', id)
    .single()

  if (!bien) {
    return { title: 'Annonce introuvable | TrouveTonAppart' }
  }

  const images = (bien.biens_images ?? []).sort((a: any, b: any) => a.ordre - b.ordre)
  const imageUrl = images.length > 0 ? images[0].url : ''
  const prixStr = `${bien.prix.toLocaleString('fr-FR')} FCFA${bien.transaction === 'location' ? '/mois' : ''}`
  const locationText = bien.quartier ? `à ${bien.quartier}, ${bien.ville || ''}` : `à ${bien.ville || ''}`
  const dynamicTitle = `${bien.type} à ${bien.transaction} ${locationText} - ${prixStr}`.trim().replace(/\s+/g, ' ')

  const description = bien.description
    ? bien.description.length > 150
      ? bien.description.substring(0, 147) + '...'
      : bien.description
    : `${bien.type} à ${bien.transaction} ${locationText} - ${prixStr}. Découvrez cette opportunité immobilière sur TrouveTonAppart.com.`

  return {
    title: dynamicTitle,
    description: description,
    alternates: {
      canonical: `/annonce/${bien.id}`,
    },
    keywords: [`${bien.type}`, `${bien.transaction}`, 'Sénégal', 'Immobilier', 'TrouveTonAppart', bien.ville || ''],
    openGraph: {
      title: dynamicTitle,
      description: description,
      images: imageUrl ? [{ url: imageUrl }] : [],
      type: 'article',
      url: `/annonce/${bien.id}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: dynamicTitle,
      description: description,
      images: imageUrl ? [imageUrl] : [],
    },
  }
}

export default async function AnnoncePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: bien } = await supabase
    .from('biens')
    .select('*, biens_images(url, ordre), profiles(nom, is_verified, type_compte)')
    .eq('id', id)
    .single()

  if (!bien) {
    notFound()
  }

  if (bien.statut_moderation === 'suspendu' || bien.statut_moderation === 'rejete') {
    return (
      <div className="min-h-screen bg-sable-fond flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-3xl shadow-sm text-center max-w-md border border-red-100">
          <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-black text-quasi-noir mb-2">Annonce suspendue</h1>
          <p className="text-ardoise-gris mb-6">
            Cette annonce a été retirée suite à une modération ou à de multiples signalements.
          </p>
          <Link
            href="/recherche"
            className="inline-block bg-indigo-principal text-white font-bold px-6 py-3 rounded-xl hover:bg-indigo-800 transition-colors"
          >
            Retour à la recherche
          </Link>
        </div>
      </div>
    )
  }

  // Incrémenter le compteur de vues de façon asynchrone
  supabase.rpc('increment_vues_bien', { p_bien_id: id }).then(({ error }) => {
    if (error) console.error('Erreur increment_vues:', error)
  })

  const images = (bien.biens_images ?? []).sort(
    (a: { ordre: number }, b: { ordre: number }) => a.ordre - b.ordre
  )
  const isDisponible = bien.statut === 'disponible'
  const estSponsorise = bien.sponsorise_jusqu_a ? new Date(bien.sponsorise_jusqu_a) > new Date() : false
  const scoreConfiance = calculerScoreConfiance(bien, bien.profiles)

  const schemaOrg = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: bien.titre,
    description: bien.description || `${bien.type} à ${bien.transaction}`,
    image: images.map((i: any) => i.url),
    datePosted: bien.created_at,
    offers: {
      '@type': 'Offer',
      price: bien.prix,
      priceCurrency: 'XOF',
      availability: isDisponible ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
      url: `https://trouvetonappart.com/annonce/${bien.id}`,
    },
    place: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: bien.ville,
        addressRegion: bien.quartier,
        addressCountry: 'SN',
      },
      geo:
        bien.latitude && bien.longitude
          ? {
              '@type': 'GeoCoordinates',
              latitude: bien.latitude,
              longitude: bien.longitude,
            }
          : undefined,
    },
  }

  return (
    <div className="min-h-screen bg-sable-fond pt-24 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrg) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Barre supérieure : Retour + Partager */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link
            href="/recherche"
            className="inline-flex items-center gap-2 text-sm font-bold text-quasi-noir bg-white hover:bg-indigo-50 hover:text-indigo-principal px-4 py-2.5 rounded-2xl border border-slate-200/80 shadow-2xs transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Retour aux annonces
          </Link>

          <div className="flex items-center gap-2">
            {estSponsorise && (
              <span className="inline-flex items-center gap-1.5 bg-safran-accent text-quasi-noir text-xs font-black uppercase px-3.5 py-2 rounded-2xl shadow-xs">
                <Sparkles className="w-3.5 h-3.5" /> En 1ère page
              </span>
            )}
          </div>
        </div>

        {/* Galerie photos moderne */}
        <div className="mb-10 rounded-3xl overflow-hidden shadow-lg border-4 border-white bg-white grid grid-cols-1 md:grid-cols-12 gap-2 h-75 sm:h-105 md:h-125">
          {images.length > 0 ? (
            <>
              {/* Grande image principale */}
              <div
                className={`relative h-full w-full ${
                  images.length === 1 ? 'md:col-span-12' : 'md:col-span-8'
                } overflow-hidden`}
              >
                <Image
                  src={images[0].url}
                  alt={bien.titre}
                  fill
                  priority
                  className="object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
              {/* Images secondaires */}
              {images.length > 1 && (
                <div className="hidden md:grid md:col-span-4 grid-rows-2 gap-2 h-full">
                  {images[1] ? (
                    <div className="relative h-full w-full overflow-hidden">
                      <Image
                        src={images[1].url}
                        alt={`${bien.titre} - 2`}
                        fill
                        className="object-cover hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                  ) : (
                    <div className="bg-sable-fond h-full w-full" />
                  )}
                  {images[2] ? (
                    <div className="relative h-full w-full overflow-hidden">
                      <Image
                        src={images[2].url}
                        alt={`${bien.titre} - 3`}
                        fill
                        className="object-cover hover:scale-105 transition-transform duration-700"
                      />
                      {images.length > 3 && (
                        <div className="absolute inset-0 bg-quasi-noir/60 flex items-center justify-center text-white font-display font-black text-xl">
                          +{images.length - 3} photo{images.length - 3 > 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-sable-fond h-full w-full flex items-center justify-center text-xs font-bold text-ardoise-gris">
                      {images.length} photos
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="col-span-1 md:col-span-12 h-full flex flex-col items-center justify-center bg-linear-to-br from-indigo-50/50 to-slate-100 text-ardoise-gris/60">
              <Home className="w-16 h-16 mb-3 text-indigo-principal/30" />
              <span className="font-bold text-base">Pas de photo disponible pour ce bien</span>
            </div>
          )}
        </div>

        {/* Miniatures supplémentaires si plus de 1 photo (visibles sur mobile et desktop) */}
        {images.length > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-4 mb-6">
            {images.map((img: { url: string; ordre: number }, index: number) => (
              <a
                key={img.url + index}
                href={img.url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative w-24 h-18 sm:w-28 sm:h-20 rounded-2xl overflow-hidden shrink-0 border-2 border-white shadow-sm hover:border-indigo-principal transition-all"
                title={`Voir la photo ${index + 1} en grand`}
              >
                <Image src={img.url} alt={`Photo ${index + 1}`} fill className="object-cover" />
              </a>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Colonne principale (Détails) */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-8">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="bg-indigo-principal text-white px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider">
                  À {bien.transaction === 'location' ? 'Louer' : 'Vendre'}
                </span>
                <span className="bg-sable-fond border border-slate-200 text-quasi-noir px-3.5 py-1 rounded-full text-xs font-bold capitalize">
                  {bien.type}
                </span>
                <StatutBienBadge statut={bien.statut} />
                {bien.statut_moderation === 'valide' && (
                  <span className="flex items-center gap-1 bg-emeraude/15 text-emeraude px-3 py-1 rounded-full text-xs font-black">
                    <ShieldCheck className="w-4 h-4" /> Annonce Vérifiée
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-black text-quasi-noir mb-3 leading-tight">
                {bien.titre}
              </h1>

              <p className="text-ardoise-gris text-base sm:text-lg font-semibold flex items-center gap-2">
                <MapPin className="w-5 h-5 text-safran-accent shrink-0" />
                {raccourcirAdresse(bien.adresse) || `${bien.quartier ? `${bien.quartier}, ` : ''}${bien.ville || 'Sénégal'}`}
              </p>

              {/* Badges de caractéristiques */}
              {(bien.nb_chambres || bien.superficie) && (
                <div className="flex flex-wrap gap-4 pt-6 mt-6 border-t border-slate-100">
                  {bien.nb_chambres && (
                    <div className="flex items-center gap-3.5 bg-sable-fond px-5 py-3.5 rounded-2xl border border-slate-200/70">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-principal flex items-center justify-center">
                        <BedDouble className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[11px] text-ardoise-gris font-bold uppercase tracking-wide">
                          Chambres
                        </p>
                        <p className="font-display font-black text-quasi-noir text-lg">
                          {bien.nb_chambres} chambre{bien.nb_chambres > 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                  )}
                  {bien.superficie && (
                    <div className="flex items-center gap-3.5 bg-sable-fond px-5 py-3.5 rounded-2xl border border-slate-200/70">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-principal flex items-center justify-center">
                        <Maximize2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[11px] text-ardoise-gris font-bold uppercase tracking-wide">
                          Superficie
                        </p>
                        <p className="font-display font-black text-quasi-noir text-lg">
                          {bien.superficie} m²
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Description du bien */}
            {bien.description && (
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
                <h2 className="font-display font-black mb-4 text-quasi-noir text-xl sm:text-2xl">
                  Description & Détails du bien
                </h2>
                <div className="text-quasi-noir/85 whitespace-pre-line leading-relaxed text-base sm:text-lg">
                  {bien.description}
                </div>
              </div>
            )}

            {/* Section Confiance & Fiabilité */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
              <h2 className="font-display font-black mb-4 text-quasi-noir text-xl sm:text-2xl flex items-center gap-2">
                <Shield className="w-6 h-6 text-indigo-principal" />
                Confiance & Fiabilité de l&apos;annonce
              </h2>
              <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
                <div className="shrink-0 relative w-22 h-22">
                  <svg viewBox="0 0 36 36" className="w-22 h-22 stroke-current text-indigo-principal">
                    <path
                      className="text-slate-100"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      strokeWidth="3.5"
                    />
                    <path
                      className="text-emeraude"
                      strokeDasharray={`${scoreConfiance}, 100`}
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      strokeWidth="3.5"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-black text-quasi-noir">{scoreConfiance}%</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-base font-black text-quasi-noir mb-1">
                    Indice de transparence : {scoreConfiance}/100
                  </h3>
                  <p className="text-ardoise-gris text-sm leading-relaxed">
                    Calculé selon les photos fournies, la précision de l&apos;adresse au Sénégal et la vérification du propriétaire.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {bien.profiles?.is_verified && (
                  <BadgeConfiance type={bien.profiles?.type_compte === 'agence' ? 'agence' : 'owner'} />
                )}
                {bien.photos_verified && <BadgeConfiance type="photos" />}
                {bien.availability_confirmed_at && <BadgeConfiance type="availability" />}
                {scoreConfiance >= 80 && <BadgeConfiance type="annonce" />}
              </div>
            </div>
          </div>

          {/* Colonne latérale (Prix & Contact - Sticky) */}
          <div className="lg:col-span-5 xl:col-span-4 relative">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white rounded-3xl shadow-xl border border-slate-200/90 p-6 sm:p-7">
                {/* Encart Prix en FCFA */}
                <div className="mb-6 pb-5 border-b border-slate-100">
                  <p className="text-xs font-black text-ardoise-gris uppercase tracking-wider mb-1">
                    {bien.transaction === 'location' ? 'Loyer mensuel' : 'Prix de vente demandé'}
                  </p>
                  <p className="font-display font-black text-indigo-principal text-3xl sm:text-4xl">
                    {bien.prix.toLocaleString('fr-FR')}{' '}
                    <span className="text-lg font-black text-quasi-noir">FCFA</span>
                  </p>
                </div>

                {/* Profil Propriétaire / Agence */}
                {bien.profiles && (
                  <div className="mb-6 flex items-center gap-3.5 p-4 rounded-2xl bg-sable-fond border border-slate-200/80">
                    <div className="w-12 h-12 bg-indigo-principal text-white rounded-2xl flex items-center justify-center text-lg font-black uppercase shrink-0 shadow-sm">
                      {bien.profiles.nom ? bien.profiles.nom.charAt(0) : 'P'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-quasi-noir text-base truncate">
                          {bien.profiles.nom || 'Propriétaire'}
                        </p>
                        {bien.profiles.is_verified && (
                          <span title="Profil vérifié" className="flex shrink-0 text-emeraude">
                            <CheckCircle2 className="w-4 h-4" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ardoise-gris font-semibold capitalize">
                        {bien.profiles.type_compte === 'agence' ? 'Agence Immobilière' : 'Propriétaire / Bailleur'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Boutons Contact Direct (Téléphone & WhatsApp) */}
                {(bien.telephone || bien.whatsapp) && (
                  <ContactButtons
                    bienId={bien.id}
                    titre={bien.titre}
                    telephone={bien.telephone}
                    whatsapp={bien.whatsapp}
                  />
                )}

                {/* Conseil Anti-Arnaque spécifique au Sénégal */}
                <div className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs leading-relaxed">
                  <p className="font-black mb-1">🛡️ Conseil de sécurité au Sénégal :</p>
                  <p>
                    Ne payez <strong>jamais d&apos;avance par Wave ou Orange Money</strong> pour « réserver » ou « visiter » avant d&apos;avoir visité le bien sur place.
                  </p>
                </div>

                {/* Bouton Partager */}
                <div className="mb-6">
                  <BoutonPartagerNatif titre={bien.titre} />
                </div>

                {/* Formulaire de Demande de Visite */}
                <div id="contact-form" className="pt-6 border-t border-slate-200/80">
                  <h2 className="text-lg font-black text-quasi-noir mb-4">
                    Laisser mes coordonnées au propriétaire
                  </h2>
                  <FormulaireContact bienId={bien.id} />
                  <BoutonSignaler bienId={bien.id} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky CTA (Bottom Bar) */}
      <div className="lg:hidden fixed bottom-[calc(env(safe-area-inset-bottom,0px)+64px)] sm:bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 shadow-[0_-10px_30px_rgba(15,23,42,0.08)] z-40 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] text-ardoise-gris uppercase font-bold">
            {bien.transaction === 'location' ? 'Loyer mensuel' : 'Prix'}
          </p>
          <p className="font-display font-black text-indigo-principal text-lg">
            {bien.prix.toLocaleString('fr-FR')} FCFA
          </p>
        </div>
        <a
          href="#contact-form"
          className="bg-indigo-principal text-white font-black py-2.5 px-6 rounded-xl hover:bg-indigo-800 transition-colors shadow-md text-sm"
        >
          Contacter le propriétaire
        </a>
      </div>
    </div>
  )
}
