import { Metadata } from 'next'
import CarteAnnonce from '@/components/CarteAnnonce'
import { MapPin, Search, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { searchBiensPubliques } from '@/lib/services/bien.service'
import { FadeIn, StaggerGroup, StaggerItem } from '@/components/ui/MotionPrimitives'

const formatVille = (villeStr: string) => {
  const decoded = decodeURIComponent(villeStr).replace(/-/g, ' ')
  return decoded.replace(/\b\w/g, (l) => l.toUpperCase())
}

type Props = {
  params: Promise<{ ville: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ville } = await params
  const villeFormatee = formatVille(ville)

  return {
    title: `Logements à ${villeFormatee} : Location et Vente en FCFA`,
    description: `Découvrez toutes les maisons, appartements, studios et terrains à louer ou à vendre à ${villeFormatee} au Sénégal. Contact direct propriétaire par téléphone et WhatsApp.`,
    openGraph: {
      title: `Immobilier à ${villeFormatee} | TrouveTonAppart Sénégal`,
      description: `Trouvez votre prochain logement à ${villeFormatee} parmi nos annonces vérifiées. Location et Vente en FCFA.`,
      url: `/immobilier/${ville}`,
    },
  }
}

export default async function VilleImmobilierPage({ params }: Props) {
  const { ville } = await params
  const villeOriginale = decodeURIComponent(ville).replace(/-/g, ' ')
  const villeFormatee = formatVille(ville)

  const annonces = await searchBiensPubliques({ ville: villeOriginale })

  const schemaLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Biens immobiliers à ${villeFormatee}`,
    description: `Liste des annonces de location et vente à ${villeFormatee}`,
    itemListElement: annonces.map((bien, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'RealEstateListing',
        url: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://trouvetonappart.com'}/annonce/${bien.id}`,
        name: bien.titre,
        image: bien.image_principale || undefined,
        offers: {
          '@type': 'Offer',
          price: bien.prix,
          priceCurrency: 'XOF',
          businessFunction: bien.transaction === 'location' ? 'LeaseOut' : 'Sell',
        },
      },
    })),
  }

  return (
    <div className="min-h-screen bg-sable-fond pt-28 pb-24 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaLd) }}
      />

      <div className="max-w-7xl mx-auto">
        <FadeIn y={14}>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-ardoise-gris hover:text-indigo-principal mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Retour à l&apos;accueil
          </Link>

          <div className="bg-linear-to-br from-indigo-principal via-[#182280] to-quasi-noir text-white rounded-3xl p-8 sm:p-12 mb-10 shadow-xl relative overflow-hidden">
            <div className="absolute -top-12 -right-12 opacity-10 pointer-events-none">
              <MapPin className="w-64 h-64" />
            </div>

            <div className="relative z-10 max-w-2xl">
              <span className="inline-block bg-safran-accent text-quasi-noir text-xs font-black uppercase tracking-wider px-3.5 py-1 rounded-full mb-3">
                Immobilier à {villeFormatee}
              </span>
              <h1 className="text-3xl sm:text-5xl font-display font-black mb-3 leading-tight">
                Maisons, Appartements &amp; Terrains à {villeFormatee}
              </h1>
              <p className="text-base sm:text-lg text-indigo-100 font-medium">
                {annonces.length} bien(s) disponible(s) à louer ou à acheter à {villeFormatee}.
              </p>
            </div>
          </div>
        </FadeIn>

        {annonces.length === 0 ? (
          <FadeIn className="bg-white rounded-3xl p-10 text-center flex flex-col items-center justify-center border border-slate-200/80 shadow-xs">
            <div className="w-16 h-16 bg-indigo-50 text-indigo-principal rounded-2xl flex items-center justify-center mb-4">
              <Search className="w-8 h-8" />
            </div>
            <h2 className="font-display text-xl font-black text-quasi-noir mb-2">
              Aucune annonce disponible à {villeFormatee} pour le moment
            </h2>
            <p className="text-ardoise-gris mb-6 max-w-md text-sm sm:text-base">
              Vous êtes propriétaire à {villeFormatee} ? Publiez gratuitement la première annonce ou explorez les autres villes du Sénégal.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/mes-annonces/nouveau"
                className="btn-shimmer bg-safran-accent text-quasi-noir px-6 py-3 rounded-2xl font-black text-sm shadow-md"
              >
                Publier gratuitement à {villeFormatee}
              </Link>
              <Link
                href="/recherche"
                className="bg-indigo-principal text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-md hover:bg-indigo-800 transition-colors"
              >
                Voir toutes les annonces au Sénégal
              </Link>
            </div>
          </FadeIn>
        ) : (
          <StaggerGroup stagger={0.08} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {annonces.map((bien) => (
              <StaggerItem key={bien.id} className="h-full">
                <CarteAnnonce bien={bien} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
    </div>
  )
}
