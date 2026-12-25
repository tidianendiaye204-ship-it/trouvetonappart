import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Home,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import { getVitrineProprietaire } from '@/lib/services/bien.service'
import { normalizeSenegalPhone } from '@/lib/utils/phone'
import CarteVitrinePartage from '@/components/CarteVitrinePartage'
import VitrineClientView from '@/components/VitrineClientView'
import { FadeIn } from '@/components/ui/MotionPrimitives'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const vitrine = await getVitrineProprietaire(id)
  if (!vitrine) {
    return { title: 'Vitrine introuvable | TrouveTonAppart Sénégal' }
  }

  const { proprietaire, biens } = vitrine
  const typeLabel =
    proprietaire.type_compte === 'agence' ? 'Agence Immobilière' : 'Propriétaire Bailleur'
  const title = `${proprietaire.nom} — Catalogue Immobilier (${biens.length} bien${
    biens.length > 1 ? 's' : ''
  }) | TrouveTonAppart`
  const description = `Consultez les ${biens.length} annonce(s) immobilière(s) de ${proprietaire.nom} (${typeLabel}) au Sénégal : photos, prix en FCFA, localisation GPS et contact WhatsApp direct.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: biens[0]?.image_principale ? [{ url: biens[0].image_principale }] : [],
    },
  }
}

export default async function VitrineProprietairePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const vitrine = await getVitrineProprietaire(id)

  if (!vitrine) {
    notFound()
  }

  const { proprietaire, biens, estExemple } = vitrine
  const tel = proprietaire.telephone || biens[0]?.telephone || null
  const waNumber = tel ? normalizeSenegalPhone(tel).waNumber : ''
  const nbDisponibles = biens.filter((b) => b.statut === 'disponible').length

  return (
    <div className="min-h-screen bg-sable-fond pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Lien retour */}
        <FadeIn y={10} duration={0.4}>
          <Link
            href="/recherche"
            className="inline-flex items-center gap-2 text-sm font-bold text-quasi-noir bg-white hover:bg-indigo-50 hover:text-indigo-principal px-4 py-2.5 rounded-2xl border border-slate-200/80 shadow-2xs transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Explorer toutes les annonces
          </Link>
        </FadeIn>

        {/* EN-TÊTE DE PRESTIGE DE LA VITRINE */}
        <FadeIn delay={0.05} y={16}>
          <div className="relative rounded-3xl overflow-hidden bg-linear-to-br from-indigo-principal via-[#17207A] to-quasi-noir text-white p-6 sm:p-10 shadow-xl">
            <div className="absolute -top-24 -right-24 w-80 h-80 bg-safran-accent/20 rounded-full blur-[110px] pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start sm:items-center gap-4 sm:gap-5">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center font-display font-black text-2xl sm:text-3xl text-safran-accent shrink-0 shadow-lg uppercase">
                  {proprietaire.nom ? proprietaire.nom.charAt(0) : 'P'}
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 bg-white/15 border border-white/20 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider">
                      <Building2 className="w-3.5 h-3.5 text-safran-accent" />
                      {proprietaire.type_compte === 'agence'
                        ? 'Agence Immobilière'
                        : 'Propriétaire / Bailleur'}
                    </span>

                    {proprietaire.is_verified && (
                      <span className="inline-flex items-center gap-1 bg-emeraude text-white px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Identité Vérifiée
                      </span>
                    )}

                    {estExemple && (
                      <span className="inline-flex items-center gap-1 bg-safran-accent text-quasi-noir px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider">
                        Vitrine de Démonstration
                      </span>
                    )}
                  </div>

                  <h1 className="font-display text-2xl sm:text-4xl font-black leading-tight">
                    {proprietaire.nom}
                  </h1>

                  <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-indigo-100 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <Home className="w-4 h-4 text-safran-accent" />
                      {biens.length} bien{biens.length > 1 ? 's' : ''} au catalogue
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emeraude" />
                      {nbDisponibles} disponible{nbDisponibles > 1 ? 's' : ''} immédiatement
                    </span>
                  </div>
                </div>
              </div>

              {/* Contact direct du propriétaire / de l'agence */}
              {tel && (
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <a
                    href={`tel:${tel}`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white text-quasi-noir hover:bg-indigo-50 font-black text-xs sm:text-sm shadow-md transition-colors"
                  >
                    <Phone className="w-4 h-4 text-indigo-principal" />
                    Appeler ({tel})
                  </a>

                  {waNumber && (
                    <a
                      href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                        `Bonjour ${proprietaire.nom}, je viens de consulter votre vitrine immobilière sur TrouveTonAppart Sénégal.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-black text-xs sm:text-sm shadow-md transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Écrire sur WhatsApp
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </FadeIn>

        {/* Barre de partage Vitrine + QR Code */}
        <FadeIn delay={0.1}>
          <CarteVitrinePartage
            proprietaireId={id}
            nomProprietaire={proprietaire.nom}
            nbBiens={biens.length}
            compact
          />
        </FadeIn>

        {/* Liste & Carte GPS des biens du propriétaire */}
        <FadeIn delay={0.14}>
          {biens.length === 0 ? (
            <div className="bg-white rounded-3xl p-14 text-center border border-slate-200/80 shadow-2xs space-y-3">
              <Home className="w-10 h-10 text-indigo-principal mx-auto" />
              <h2 className="font-display text-xl font-black text-quasi-noir">
                Aucune annonce publiée pour le moment
              </h2>
              <p className="text-sm text-ardoise-gris max-w-md mx-auto">
                Les biens mis en ligne par {proprietaire.nom} apparaîtront automatiquement sur cette vitrine.
              </p>
            </div>
          ) : (
            <VitrineClientView biens={biens} />
          )}
        </FadeIn>
      </div>
    </div>
  )
}
