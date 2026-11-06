import { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import CarteAnnonce from '@/components/CarteAnnonce'
import { MapPin, Search } from 'lucide-react'
import Link from 'next/link'
import type { Bien, BienImage } from '@/types'

const formatVille = (villeStr: string) => {
  const decoded = decodeURIComponent(villeStr)
  return decoded.charAt(0).toUpperCase() + decoded.slice(1)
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
  const villeOriginale = decodeURIComponent(ville)
  const villeFormatee = formatVille(villeOriginale)

  const supabase = await createClient()

  const { data: biens, error } = await supabase
    .from('biens')
    .select('*, biens_images(url, ordre), profiles(is_verified, type_compte)')
    .eq('publie', true)
    .eq('statut', 'disponible')
    .or(`ville.ilike.%${villeOriginale}%,quartier.ilike.%${villeOriginale}%`)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Erreur chargement biens ville:', error)
  }

  const annonces: Bien[] = (biens || []).map((b: any) => {
    const images = Array.isArray(b.biens_images) ? [...b.biens_images] : []
    const sorted = images.sort(
      (a: Partial<BienImage>, c: Partial<BienImage>) => (a.ordre || 0) - (c.ordre || 0)
    )
    return {
      ...b,
      image_principale: sorted.length > 0 ? sorted[0].url : null,
    }
  })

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
        url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/annonce/${bien.id}`,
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
    <div className="min-h-screen bg-sable-fond pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaLd) }}
      />

      <div className="max-w-7xl mx-auto">
        <div className="bg-indigo-principal text-white rounded-3xl p-8 sm:p-12 mb-10 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 p-12 opacity-10">
            <MapPin className="w-64 h-64" />
          </div>

          <div className="relative z-10 max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-display font-black mb-4 leading-tight">
              Maisons & Appartements à {villeFormatee}
            </h1>
            <p className="text-lg text-indigo-50 font-medium">
              {annonces.length} logement(s) et terrain(s) disponibles à louer ou à vendre à {villeFormatee}.
            </p>
          </div>
        </div>

        {annonces.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center flex flex-col items-center justify-center border border-ardoise-gris/10">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-ardoise-gris" />
            </div>
            <h2 className="text-xl font-bold text-quasi-noir mb-2">
              Aucune annonce disponible à {villeFormatee} pour le moment
            </h2>
            <p className="text-ardoise-gris mb-6">
              De nouvelles maisons sont ajoutées régulièrement. Consultez toutes nos annonces au Sénégal :
            </p>
            <Link
              href="/recherche"
              className="bg-indigo-principal text-white px-6 py-3 rounded-full font-bold shadow-md hover:bg-indigo-600 transition-colors"
            >
              Voir toutes les maisons disponibles
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
            {annonces.map((bien) => (
              <CarteAnnonce key={bien.id} bien={bien} />
            ))}
          </div>
        )}

        {annonces.length > 0 && (
          <div className="bg-white rounded-3xl p-8 border border-ardoise-gris/10 shadow-sm mt-10">
            <h2 className="text-xl font-bold text-quasi-noir mb-4">
              Louer ou acheter un logement à {villeFormatee}
            </h2>
            <p className="text-ardoise-gris text-sm leading-relaxed mb-4">
              Que vous cherchiez une chambre, un studio, un appartement familial, une villa ou un terrain à {villeFormatee}, TrouveTonAppart vous permet de contacter directement le propriétaire par téléphone ou sur WhatsApp.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
