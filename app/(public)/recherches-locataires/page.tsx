import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Search } from 'lucide-react'
import { listerDemandesRecherche } from '@/app/actions/recherches'
import MurRecherchesClient from '@/components/MurRecherchesClient'

export const metadata: Metadata = {
  title: 'Recherches des Locataires & Acheteurs au Sénégal | TrouveTonAppart',
  description:
    'Publiez gratuitement votre recherche de logement au Sénégal ou consultez les budgets des locataires et acheteurs actifs.',
}

export default async function RecherchesLocatairesPage() {
  const { demandes, estConnecte, estAdmin } = await listerDemandesRecherche(30)

  return (
    <div className="min-h-screen bg-sable-fond pt-26 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/recherche"
              className="inline-flex items-center gap-2 text-xs font-bold text-ardoise-gris hover:text-indigo-principal mb-3 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Voir les annonces publiées
            </Link>
            <h1 className="font-display text-2xl sm:text-4xl font-black text-quasi-noir flex items-center gap-2.5">
              <Search className="w-7 h-7 text-indigo-principal shrink-0" />
              Ce que cherchent les locataires
            </h1>
            <p className="text-sm text-ardoise-gris mt-1">
              Déposez votre besoin en 20 secondes ou proposez directement votre bien aux chercheurs actifs.
            </p>
          </div>
        </div>

        <MurRecherchesClient
          initialDemandes={demandes}
          estConnecte={estConnecte}
          estAdmin={estAdmin}
        />
      </div>
    </div>
  )
}
