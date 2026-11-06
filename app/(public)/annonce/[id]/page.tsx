import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import FormulaireContact from '@/components/FormulaireContact'
import BoutonSignaler from '@/components/BoutonSignaler'
import BoutonPartagerNatif from '@/components/BoutonPartagerNatif'
import ContactButtons from '@/components/ContactButtons'
import { MapPin, BedDouble, Maximize2, Home, ArrowLeft, Shield } from 'lucide-react'
import BadgeConfiance from '@/components/BadgeConfiance'
import StatutBienBadge from '@/components/StatutBienBadge'
import { calculerScoreConfiance } from '@/lib/utils/trustScore'
import { ShieldAlert, ShieldCheck } from 'lucide-react'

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
  // Création d'un titre SEO fort: [Type] à [Transaction] à [Quartier], [Ville] - [Prix] FCFA
  const locationText = bien.quartier ? `à ${bien.quartier}, ${bien.ville || ''}` : `à ${bien.ville || ''}`
  const dynamicTitle = `${bien.type} à ${bien.transaction} ${locationText} - ${prixStr}`.trim().replace(/\s+/g, ' ')

  const description = bien.description 
    ? (bien.description.length > 150 ? bien.description.substring(0, 147) + '...' : bien.description)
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
          <p className="text-ardoise-gris mb-6">Cette annonce a été retirée suite à une modération ou à de multiples signalements.</p>
          <Link href="/recherche" className="inline-block bg-indigo-principal text-white font-bold px-6 py-3 rounded-xl hover:bg-indigo-600 transition-colors">
            Retour à la recherche
          </Link>
        </div>
      </div>
    )
  }

  // Incrémenter le compteur de vues de façon asynchrone (ne bloque pas le rendu)
  supabase.rpc('increment_vues_bien', { p_bien_id: id }).then(({ error }) => {
    if (error) console.error("Erreur increment_vues:", error)
  })

  const images = (bien.biens_images ?? []).sort(
    (a: { ordre: number }, b: { ordre: number }) => a.ordre - b.ordre
  )
  const isDisponible = bien.statut === 'disponible'
  const scoreConfiance = calculerScoreConfiance(bien, bien.profiles)

  // Schema.org RealEstateListing
  const schemaOrg = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "name": bien.titre,
    "description": bien.description || `${bien.type} à ${bien.transaction}`,
    "image": images.map((i: any) => i.url),
    "datePosted": bien.created_at,
    "offers": {
      "@type": "Offer",
      "price": bien.prix,
      "priceCurrency": "XOF",
      "availability": isDisponible ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      "url": `https://trouvetonappart.com/annonce/${bien.id}`
    },
    "place": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": bien.ville,
        "addressRegion": bien.quartier,
        "addressCountry": "SN"
      },
      "geo": (bien.latitude && bien.longitude) ? {
        "@type": "GeoCoordinates",
        "latitude": bien.latitude,
        "longitude": bien.longitude
      } : undefined
    }
  }

  return (
    <div className="min-h-screen bg-sable-fond pt-8 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrg) }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* En-tête de retour */}
        <div className="mb-6">
          <Link href="/recherche" className="inline-flex items-center text-sm font-bold text-ardoise-gris hover:text-indigo-principal transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Retour à la recherche
          </Link>
        </div>

        {/* Galerie photos (Masonry) */}
        <div className="mb-10 rounded-3xl overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-2 gap-2 h-75 sm:h-100 md:h-125">
          {images.length > 0 ? (
            <>
              {/* Grande image principale */}
              <div className="relative h-full w-full col-span-1">
                <Image src={images[0].url} alt={bien.titre} fill className="object-cover hover:scale-105 transition-transform duration-700" />
              </div>
              {/* Images secondaires */}
              <div className="hidden md:grid grid-rows-2 gap-2 h-full">
                {images[1] ? (
                  <div className="relative h-full w-full">
                    <Image src={images[1].url} alt={`${bien.titre} - 2`} fill className="object-cover hover:scale-105 transition-transform duration-700" />
                  </div>
                ) : (
                  <div className="bg-white/50 h-full w-full"></div>
                )}
                {images[2] ? (
                  <div className="relative h-full w-full">
                    <Image src={images[2].url} alt={`${bien.titre} - 3`} fill className="object-cover hover:scale-105 transition-transform duration-700" />
                  </div>
                ) : (
                  <div className="bg-white/50 h-full w-full"></div>
                )}
              </div>
            </>
          ) : (
            <div className="col-span-1 md:col-span-2 h-full flex flex-col items-center justify-center bg-linear-to-br from-sable-fond to-ardoise-gris/10 text-ardoise-gris/50">
              <Home className="w-16 h-16 mb-4 opacity-50" />
              <span className="font-medium text-lg">Pas de photo disponible</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Colonne principale (Détails) */}
          <div className="lg:col-span-2 space-y-10">
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="bg-indigo-principal/10 text-indigo-principal px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  À {bien.transaction === 'location' ? 'Louer' : 'Vendre'}
                </span>
                <span className="bg-white border border-ardoise-gris/20 text-quasi-noir px-3 py-1 rounded-full text-xs font-bold shadow-sm capitalize">
                  {bien.type}
                </span>
                <StatutBienBadge statut={bien.statut} />
                {bien.statut_moderation === 'valide' && (
                  <span className="flex items-center gap-1 bg-emeraude/10 text-emeraude px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                    <ShieldCheck className="w-4 h-4" /> Annonce Vérifiée
                  </span>
                )}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-black text-quasi-noir mb-4 leading-tight">{bien.titre}</h1>
              <p className="text-ardoise-gris text-lg flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-principal" />
                {raccourcirAdresse(bien.adresse)}
              </p>
            </div>

            {/* Badges de caractéristiques */}
            <div className="flex flex-wrap gap-4 py-6 border-y border-ardoise-gris/10">
              {bien.nb_chambres && (
                <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl border border-ardoise-gris/10 shadow-sm">
                  <BedDouble className="w-6 h-6 text-indigo-principal" />
                  <div>
                    <p className="text-xs text-ardoise-gris font-bold uppercase tracking-wide">Chambres</p>
                    <p className="font-bold text-quasi-noir text-lg">{bien.nb_chambres}</p>
                  </div>
                </div>
              )}
              {bien.superficie && (
                <div className="flex items-center gap-3 bg-white px-5 py-3 rounded-2xl border border-ardoise-gris/10 shadow-sm">
                  <Maximize2 className="w-6 h-6 text-indigo-principal" />
                  <div>
                    <p className="text-xs text-ardoise-gris font-bold uppercase tracking-wide">Surface</p>
                    <p className="font-bold text-quasi-noir text-lg">{bien.superficie} m²</p>
                  </div>
                </div>
              )}
            </div>

            {/* Section Confiance & Fiabilité */}
            <div>
              <h2 className="font-display font-bold mb-4 text-quasi-noir text-2xl flex items-center gap-2">
                <Shield className="w-6 h-6 text-indigo-principal" />
                Confiance & Fiabilité
              </h2>
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-ardoise-gris/10 shadow-sm">
                <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
                  <div className="shrink-0 relative w-24 h-24">
                    <svg viewBox="0 0 36 36" className="w-24 h-24 stroke-current text-indigo-principal">
                      <path
                        className="text-ardoise-gris/10"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        strokeWidth="3"
                      />
                      <path
                        className="text-indigo-principal"
                        strokeDasharray={`${scoreConfiance}, 100`}
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        strokeWidth="3"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-black text-quasi-noir">{scoreConfiance}</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-quasi-noir mb-1">Score de confiance</h3>
                    <p className="text-ardoise-gris text-sm">Ce score est calculé sur 100 et évalue la fiabilité de l'annonce en fonction des vérifications effectuées.</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {bien.profiles?.is_verified && (
                    <BadgeConfiance type={bien.profiles?.type_compte === 'agence' ? 'agence' : 'owner'} />
                  )}
                  {bien.photos_verified && <BadgeConfiance type="photos" />}
                  {bien.availability_confirmed_at && <BadgeConfiance type="availability" />}
                  {(scoreConfiance >= 80) && <BadgeConfiance type="annonce" />}
                </div>
              </div>
            </div>

            {bien.description && (
              <div>
                <h2 className="font-display font-bold mb-4 text-quasi-noir text-2xl">À propos de ce bien</h2>
                <div className="text-ardoise-gris whitespace-pre-line leading-relaxed text-lg bg-white p-6 sm:p-8 rounded-3xl border border-ardoise-gris/10 shadow-sm">
                  {bien.description}
                </div>
              </div>
            )}
          </div>

          {/* Colonne latérale (Prix & Contact - Sticky) */}
          <div className="relative">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white rounded-3xl shadow-xl border border-ardoise-gris/10 p-6 sm:p-8">
                
                {/* Encart Prix */}
                <div className="mb-8">
                  <p className="text-sm font-bold text-ardoise-gris uppercase tracking-wider mb-2">Prix {bien.transaction === 'location' ? 'mensuel' : 'demandé'}</p>
                  <p className="font-display font-black text-indigo-principal text-3xl sm:text-4xl">
                    {bien.prix.toLocaleString('fr-FR')} <span className="text-xl">FCFA</span>
                  </p>
                </div>

                {/* Profil Propriétaire / Agence */}
                {bien.profiles && (
                  <div className="mb-8 flex items-center gap-4 p-4 rounded-2xl bg-sable-fond/50 border border-ardoise-gris/10">
                    <div className="w-14 h-14 bg-indigo-principal text-white rounded-full flex items-center justify-center text-xl font-bold uppercase shrink-0">
                      {bien.profiles.nom ? bien.profiles.nom.charAt(0) : 'U'}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-quasi-noir text-lg line-clamp-1">{bien.profiles.nom || 'Utilisateur inconnu'}</p>
                        {bien.profiles.is_verified && (
                          <span title="Profil vérifié" className="flex shrink-0">
                            <ShieldCheck className="w-5 h-5 text-indigo-principal" />
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ardoise-gris font-medium capitalize mb-1">
                        {bien.profiles.type_compte === 'agence' ? 'Agence Immobilière' : 'Propriétaire Particulier'}
                      </p>
                      {/* Fake Avis / Notes (UI Only for now) */}
                      {bien.profiles.type_compte === 'agence' && (
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-amber-400 text-sm">★</span>
                          <span className="text-amber-400 text-sm">★</span>
                          <span className="text-amber-400 text-sm">★</span>
                          <span className="text-amber-400 text-sm">★</span>
                          <span className="text-amber-400 text-sm opacity-50">★</span>
                          <span className="text-xs font-bold text-quasi-noir ml-1">4.2</span>
                          <span className="text-xs text-ardoise-gris ml-1">(12 avis)</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Boutons Contact Direct (Avec Tracking) */}
                {(bien.telephone || bien.whatsapp) && (
                  <ContactButtons 
                    bienId={bien.id} 
                    titre={bien.titre} 
                    telephone={bien.telephone} 
                    whatsapp={bien.whatsapp} 
                  />
                )}

                {/* Conseil Anti-Arnaque spécifique au Sénégal */}
                <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
                  <p className="font-bold mb-1">🛡️ Conseil de sécurité au Sénégal :</p>
                  <p>Ne payez <strong>jamais d&apos;argent (Wave / Orange Money)</strong> pour « réserver » ou « visiter » avant d&apos;avoir vu la maison de vos propres yeux avec le propriétaire.</p>
                </div>
                
                {/* Bouton Partager (Toujours visible) */}
                <div className="mb-8">
                  <BoutonPartagerNatif titre={bien.titre} />
                </div>

                <hr className="border-ardoise-gris/10 mb-8" />

                {/* Formulaire de Contact */}
                <div id="contact-form" className="bg-white rounded-3xl p-8 shadow-xl border border-ardoise-gris/10">
                  <h2 className="text-xl font-bold text-quasi-noir mb-6">Contacter le propriétaire</h2>
                  <FormulaireContact 
                    bienId={bien.id} 
                  />
                  
                  <BoutonSignaler bienId={bien.id} />
                </div>
                
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Sticky CTA (Bottom Bar) */}
      <div className="lg:hidden fixed bottom-16 sm:bottom-0 left-0 right-0 bg-white border-t border-ardoise-gris/10 p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-50 flex items-center justify-between">
        <div>
          <p className="text-[10px] text-ardoise-gris uppercase font-bold">{bien.transaction === 'location' ? 'Loyer' : 'Prix'}</p>
          <p className="font-black text-indigo-principal text-lg">{bien.prix.toLocaleString('fr-FR')} FCFA</p>
        </div>
        <a 
          href="#contact-form"
          className="bg-quasi-noir text-white font-bold py-3 px-6 rounded-xl hover:bg-quasi-noir/90 transition-colors shadow-lg"
        >
          Contacter
        </a>
      </div>

    </div>
  )
}
