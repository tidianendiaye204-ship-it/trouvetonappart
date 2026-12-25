import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getBienById, getBiensSimilaires } from '@/lib/services/bien.service'
import CarteAnnonce from '@/components/CarteAnnonce'
import FormulaireContact from '@/components/FormulaireContact'
import BoutonSignaler from '@/components/BoutonSignaler'
import BoutonPartagerNatif from '@/components/BoutonPartagerNatif'
import BoutonFavori from '@/components/BoutonFavori'
import ContactButtons from '@/components/ContactButtons'
import GalerieAnnonce from '@/components/GalerieAnnonce'
import {
  MapPin,
  BedDouble,
  Maximize2,
  ArrowLeft,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Zap,
  Droplets,
  Sofa,
  SunMedium,
  FileCheck2,
  KeyRound,
  Wallet,
  ArrowRight,
} from 'lucide-react'
import BadgeConfiance from '@/components/BadgeConfiance'
import StatutBienBadge from '@/components/StatutBienBadge'
import { calculerScoreConfiance } from '@/lib/utils/trustScore'
import { FadeIn } from '@/components/ui/MotionPrimitives'
import {
  formatPapierLabel,
  hasActiveCriteres,
  parseDescriptionWithCriteres,
} from '@/lib/utils/criteresSenegal'

function raccourcirAdresse(adresseComplete?: string | null): string {
  if (!adresseComplete) return ''
  return adresseComplete.split(',').slice(0, 2).join(',').trim()
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const bien = await getBienById(id)

  if (!bien) {
    return { title: 'Annonce introuvable | TrouveTonAppart' }
  }

  const images = (bien.biens_images ?? []).sort((a: any, b: any) => a.ordre - b.ordre)
  const imageUrl = images.length > 0 ? images[0].url : ''
  const prixStr = `${bien.prix.toLocaleString('fr-FR')} FCFA${bien.transaction === 'location' ? '/mois' : ''}`
  const locationText = bien.quartier ? `à ${bien.quartier}, ${bien.ville || ''}` : `à ${bien.ville || ''}`
  const dynamicTitle = `${bien.type} à ${bien.transaction} ${locationText} - ${prixStr}`.trim().replace(/\s+/g, ' ')

  const { cleanDescription: metaCleanDesc } = parseDescriptionWithCriteres(bien.description)
  const description = metaCleanDesc
    ? metaCleanDesc.length > 150
      ? metaCleanDesc.substring(0, 147) + '...'
      : metaCleanDesc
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
  const bien = await getBienById(id)

  if (!bien) {
    notFound()
  }

  const biensSimilaires = await getBiensSimilaires(bien, 3)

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

  // Incrémenter le compteur de vues de façon asynchrone (uniquement pour les vraies annonces)
  if (!bien.est_exemple) {
    supabase.rpc('increment_vues_bien', { p_bien_id: id }).then(({ error }) => {
      if (error) console.error('Erreur increment_vues:', error)
    })
  }

  const images = (bien.biens_images ?? []).sort(
    (a: { ordre: number }, b: { ordre: number }) => a.ordre - b.ordre
  )
  const isDisponible = bien.statut === 'disponible'
  const estSponsorise = bien.sponsorise_jusqu_a ? new Date(bien.sponsorise_jusqu_a) > new Date() : false
  const scoreConfiance = calculerScoreConfiance(bien, bien.profiles)
  const { cleanDescription, criteres } = parseDescriptionWithCriteres(bien.description)
  const afficherCriteres = hasActiveCriteres(criteres)
  const totalMoisEntree = (criteres.cautionMois || 0) + (criteres.avanceMois || 0)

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
    <div className="min-h-screen bg-sable-fond pt-24 pb-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrg) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Barre supérieure : Retour + Badge 1ère page */}
        <FadeIn y={12} duration={0.45}>
          <div className="flex items-center justify-between gap-4 mb-6">
            <Link
              href="/recherche"
              className="inline-flex items-center gap-2 text-sm font-bold text-quasi-noir bg-white hover:bg-indigo-50 hover:text-indigo-principal px-4 py-2.5 rounded-2xl border border-slate-200/80 shadow-2xs transition-all"
            >
              <ArrowLeft className="w-4 h-4" /> Retour aux annonces
            </Link>

            <div className="flex items-center gap-2.5">
              {estSponsorise && (
                <span className="inline-flex items-center gap-1.5 bg-safran-accent text-quasi-noir text-xs font-black uppercase px-3.5 py-2 rounded-2xl shadow-xs animate-pulse-gold">
                  <Sparkles className="w-3.5 h-3.5" /> En 1ère page
                </span>
              )}
              <BoutonFavori bienId={bien.id} />
            </div>
          </div>
        </FadeIn>

        {/* Bannière explicative si c'est une annonce d'exemple (vitrine) */}
        {bien.est_exemple && (
          <FadeIn y={10} duration={0.4}>
            <div className="mb-6 rounded-2xl bg-indigo-50 border border-indigo-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-indigo-950">
                <strong>Annonce d&apos;illustration (Vitrine TrouveTonAppart)</strong> — Cet exemple montre comment vos biens s&apos;affichent avec galerie plein écran et WhatsApp direct. Il disparaîtra automatiquement dès la publication des annonces utilisateurs.
              </div>
              <Link
                href="/mes-annonces/nouveau"
                className="btn-shimmer inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-indigo-principal text-white text-xs font-black shrink-0 shadow-sm hover:bg-indigo-800 transition-colors"
              >
                Publier mon vrai bien gratuitement
              </Link>
            </div>
          </FadeIn>
        )}

        {/* Galerie Photo Interactive avec Lightbox Plein Écran */}
        <FadeIn delay={0.06} y={18}>
          <GalerieAnnonce images={images} titre={bien.titre} />
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Colonne principale (Détails) */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-8">
            <FadeIn delay={0.1}>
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
                  {raccourcirAdresse(bien.adresse) ||
                    `${bien.quartier ? `${bien.quartier}, ` : ''}${bien.ville || 'Sénégal'}`}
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
            </FadeIn>

            {/* Conditions d'entrée & Équipements Sénégal */}
            {afficherCriteres && (
              <FadeIn delay={0.12}>
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
                  <div>
                    <h2 className="font-display font-black text-quasi-noir text-xl sm:text-2xl">
                      Conditions &amp; Équipements
                    </h2>
                    <p className="text-xs sm:text-sm text-ardoise-gris mt-0.5">
                      Informations pratiques renseignées pour faciliter votre installation au Sénégal.
                    </p>
                  </div>

                  {(criteres.cautionMois || criteres.avanceMois || criteres.papierTerrain) && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {criteres.cautionMois ? (
                        <div className="bg-sable-fond p-4 rounded-2xl border border-slate-200/80 flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-principal flex items-center justify-center shrink-0">
                            <KeyRound className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wide text-ardoise-gris">
                              Caution
                            </p>
                            <p className="font-display font-black text-quasi-noir text-base">
                              {criteres.cautionMois} mois
                            </p>
                          </div>
                        </div>
                      ) : null}

                      {criteres.avanceMois ? (
                        <div className="bg-sable-fond p-4 rounded-2xl border border-slate-200/80 flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-principal flex items-center justify-center shrink-0">
                            <Wallet className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wide text-ardoise-gris">
                              Avance loyer
                            </p>
                            <p className="font-display font-black text-quasi-noir text-base">
                              {criteres.avanceMois} mois
                            </p>
                          </div>
                        </div>
                      ) : null}

                      {bien.transaction === 'location' && totalMoisEntree > 0 ? (
                        <div className="bg-indigo-principal/5 p-4 rounded-2xl border border-indigo-principal/20 flex items-center gap-3">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wide text-indigo-principal">
                              Budget d&apos;entrée ({totalMoisEntree} mois)
                            </p>
                            <p className="font-display font-black text-indigo-principal text-base">
                              {(bien.prix * totalMoisEntree).toLocaleString('fr-FR')} FCFA
                            </p>
                          </div>
                        </div>
                      ) : null}

                      {criteres.papierTerrain ? (
                        <div className="sm:col-span-2 bg-emeraude/10 p-4 rounded-2xl border border-emeraude/25 flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white text-emeraude flex items-center justify-center shrink-0 shadow-2xs">
                            <FileCheck2 className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wide text-emeraude">
                              Document juridique
                            </p>
                            <p className="font-display font-black text-quasi-noir text-base">
                              {formatPapierLabel(criteres.papierTerrain)}
                            </p>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  )}

                  {(criteres.woyofal ||
                    criteres.eauCourante ||
                    criteres.meuble ||
                    criteres.gardiennage ||
                    criteres.groupeElectrogene) && (
                    <div className="flex flex-wrap gap-2.5">
                      {criteres.woyofal && (
                        <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sable-fond border border-slate-200/80 text-xs font-bold text-quasi-noir">
                          <Zap className="w-4 h-4 text-safran-accent" />
                          Compteur Woyofal individuel
                        </span>
                      )}
                      {criteres.eauCourante && (
                        <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sable-fond border border-slate-200/80 text-xs font-bold text-quasi-noir">
                          <Droplets className="w-4 h-4 text-indigo-principal" />
                          Eau Sen&apos;Eau / Réserve 24h/24
                        </span>
                      )}
                      {criteres.meuble && (
                        <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sable-fond border border-slate-200/80 text-xs font-bold text-quasi-noir">
                          <Sofa className="w-4 h-4 text-indigo-principal" />
                          Logement meublé
                        </span>
                      )}
                      {criteres.gardiennage && (
                        <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sable-fond border border-slate-200/80 text-xs font-bold text-quasi-noir">
                          <ShieldCheck className="w-4 h-4 text-emeraude" />
                          Gardiennage / Sécurité
                        </span>
                      )}
                      {criteres.groupeElectrogene && (
                        <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sable-fond border border-slate-200/80 text-xs font-bold text-quasi-noir">
                          <SunMedium className="w-4 h-4 text-safran-accent" />
                          Groupe électrogène / Solaire
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </FadeIn>
            )}

            {/* Description du bien */}
            {cleanDescription && (
              <FadeIn delay={0.14}>
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
                  <h2 className="font-display font-black mb-4 text-quasi-noir text-xl sm:text-2xl">
                    Description &amp; Détails du bien
                  </h2>
                  <div className="text-quasi-noir/85 whitespace-pre-line leading-relaxed text-base sm:text-lg">
                    {cleanDescription}
                  </div>
                </div>
              </FadeIn>
            )}

            {/* Section Confiance & Fiabilité */}
            <FadeIn delay={0.18}>
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
                <h2 className="font-display font-black mb-4 text-quasi-noir text-xl sm:text-2xl flex items-center gap-2">
                  <Shield className="w-6 h-6 text-indigo-principal" />
                  Confiance &amp; Fiabilité de l&apos;annonce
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
            </FadeIn>
          </div>

          {/* Colonne latérale (Prix & Contact - Sticky) */}
          <div className="lg:col-span-5 xl:col-span-4 relative">
            <FadeIn delay={0.14} className="sticky top-24 space-y-6">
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

                {/* Profil Propriétaire / Agence avec lien vers sa Vitrine publique */}
                {bien.profiles && (
                  <div className="mb-6 p-4 rounded-2xl bg-sable-fond border border-slate-200/80 space-y-3">
                    <div className="flex items-center gap-3.5">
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

                    {(bien.proprietaire_id || bien.est_exemple) && (
                      <Link
                        href={`/vitrine/${bien.proprietaire_id || 'demo-vitrine'}`}
                        className="w-full inline-flex items-center justify-between px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200/90 text-xs font-black text-indigo-principal transition-colors"
                      >
                        <span>Voir toute la vitrine de ce bailleur</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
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
                  <p className="font-black mb-1 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-amber-700 shrink-0" />
                    Conseil de sécurité au Sénégal :
                  </p>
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
                  {bien.est_exemple ? (
                    <div className="text-center space-y-3 bg-sable-fond p-5 rounded-2xl border border-slate-200/80">
                      <p className="font-display font-black text-quasi-noir text-base">
                        Vous êtes propriétaire au Sénégal ?
                      </p>
                      <p className="text-xs text-ardoise-gris leading-relaxed">
                        Remplacez cette annonce d&apos;exemple par votre propre maison, appartement ou terrain gratuitement !
                      </p>
                      <Link
                        href="/mes-annonces/nouveau"
                        className="btn-shimmer w-full inline-flex items-center justify-center rounded-xl bg-indigo-principal text-white font-black py-3 px-4 text-xs sm:text-sm shadow-md"
                      >
                        Publier mon annonce 100 % gratuit
                      </Link>
                    </div>
                  ) : (
                    <>
                      <h2 className="font-display text-base font-black text-quasi-noir mb-3">
                        Demander une visite
                      </h2>
                      <FormulaireContact bienId={bien.id} />
                      <BoutonSignaler bienId={bien.id} />
                    </>
                  )}
                </div>
              </div>
            </FadeIn>
          </div>
        </div>

        {/* BIENS SIMILAIRES */}
        {biensSimilaires.length > 0 && (
          <FadeIn delay={0.18} className="mt-14 pt-12 border-t border-slate-200/80">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
                Biens similaires
              </h2>
              <Link
                href={`/recherche?transaction=${bien.transaction}&type=${bien.type}`}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-indigo-principal hover:underline"
              >
                Tout voir <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {biensSimilaires.map((similaire) => (
                <CarteAnnonce key={similaire.id} bien={similaire} />
              ))}
            </div>
          </FadeIn>
        )}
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
          className="btn-shimmer bg-indigo-principal text-white font-black py-2.5 px-6 rounded-xl hover:bg-indigo-800 transition-colors shadow-md text-sm"
        >
          Contacter le propriétaire
        </a>
      </div>
    </div>
  )
}
