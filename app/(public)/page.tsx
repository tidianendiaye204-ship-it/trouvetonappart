import Link from 'next/link'
import Image from 'next/image'
import {
  MapPin,
  Search,
  ArrowRight,
  ShieldCheck,
  Home,
  Building2,
  CheckCircle2,
  MessageCircle,
  FileCheck2,
  Wallet,
  Sparkles,
  PlusCircle,
  Gift,
  Star,
} from 'lucide-react'
import HomeSearchBar from '@/components/HomeSearchBar'
import BoutonInstaller from '@/components/BoutonInstaller'
import CarteAnnonce from '@/components/CarteAnnonce'
import HomeCarteSection from '@/components/HomeCarteSection'
import { searchBiensPubliques } from '@/lib/services/bien.service'
import { listerDemandesRecherche } from '@/app/actions/recherches'
import {
  FadeIn,
  StaggerGroup,
  StaggerItem,
  FloatingCard,
  InteractiveCard,
  AnimatedNumber,
} from '@/components/ui/MotionPrimitives'

const VILLES_POPULAIRES = [
  { nom: 'Dakar', quartier: 'Plateau, Almadies, Yoff, Mermoz, Sacré-Cœur...', img: '/images/demo/dakar-almadies-villa.jpg' },
  { nom: 'Keur Massar', quartier: 'Jaxaay, Parcelles, Tivaouane Peulh, Ainoumady...', img: '/images/demo/keur-massar-maison.jpg' },
  { nom: 'Pikine & Guédiawaye', query: 'Pikine', quartier: 'Hamo, Golf Sud, Dalifort, Fass Mbao...', img: '/images/demo/studio-chambre-dakar.jpg' },
  { nom: 'Rufisque & Diamniadio', query: 'Rufisque', quartier: 'Cité Tacko, Zac Mbao, Kounoune, Diamniadio...', img: '/images/demo/diamniadio-terrain.jpg' },
  { nom: 'Thiès', quartier: 'Mbour 1, Hersent, Randoulène, Nguinth...', img: '/images/demo/keur-massar-maison.jpg' },
  { nom: 'Mbour & Saly', query: 'Saly', quartier: 'Saly Portudal, Ngaparou, Somone, Mbour...', img: '/images/demo/saly-villa-piscine.jpg' },
  { nom: 'Saint-Louis', quartier: 'Sor, Île, Bango, Ngallèle...', img: '/images/demo/dakar-sacrecoeur-salon.jpg' },
  { nom: 'Touba & Régions', query: 'Touba', quartier: 'Touba, Kaolack, Ziguinchor, Kolda...', img: '/images/demo/diamniadio-terrain.jpg' },
]

export default async function LandingPage() {
  const [tousLesBiens, { demandes: demandesRecentes }] = await Promise.all([
    searchBiensPubliques(),
    listerDemandesRecherche(3),
  ])
  const biensRecents = tousLesBiens.slice(0, 6)

  return (
    <div className="flex flex-col bg-sable-fond min-h-screen font-body overflow-hidden">
      {/* HERO SECTION - Cinématique, lumineux et ultra-fluide */}
      <section className="relative pt-28 lg:pt-36 pb-16 sm:pb-24 overflow-hidden bg-linear-to-b from-indigo-50/80 via-white to-sable-fond border-b border-slate-200/70 bg-architectural-grid">
        {/* Halos Aurora vivants */}
        <div className="absolute -top-28 right-0 w-140 h-140 bg-indigo-principal/12 rounded-full blur-[120px] pointer-events-none animate-aurora" />
        <div className="absolute bottom-0 -left-16 w-120 h-120 bg-safran-accent/18 rounded-full blur-[110px] pointer-events-none animate-aurora delay-500" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Colonne de gauche */}
            <div className="lg:col-span-7 flex flex-col items-start">
              <FadeIn y={16} duration={0.5}>
                <div className="inline-flex flex-wrap items-center gap-2.5 px-4 py-2 rounded-full bg-white/95 backdrop-blur-md border border-indigo-principal/15 shadow-sm mb-6">
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emeraude opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emeraude"></span>
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-principal">
                    La Référence Immobilière au Sénégal • 100 % Gratuit
                  </span>
                </div>
              </FadeIn>

              <FadeIn delay={0.08} y={22}>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-black tracking-tight text-quasi-noir leading-[1.06] mb-6">
                  Trouvez votre logement au Sénégal,{' '}
                  <span className="relative inline-block text-indigo-principal">
                    sans stress ni arnaque.
                    <span className="absolute -bottom-1.5 left-0 w-full h-2 bg-safran-accent/70 rounded-full -z-10" />
                  </span>
                </h1>
              </FadeIn>

              <FadeIn delay={0.16} y={20}>
                <p className="text-base sm:text-lg text-quasi-noir/80 mb-8 max-w-2xl leading-relaxed font-medium">
                  Chambres, studios, appartements, villas ou terrains à{' '}
                  <strong>Dakar, Keur Massar, Thiès, Mbour</strong> et dans les 14 régions. Vraies photos, prix clair en{' '}
                  <strong>FCFA</strong> et contact direct avec le propriétaire sur <strong>WhatsApp</strong>.
                </p>
              </FadeIn>

              {/* BARRE DE RECHERCHE ANIMÉE */}
              <div className="w-full mb-7">
                <HomeSearchBar />
              </div>

              {/* BOUTONS D'ACTION RAPIDE + INSTALLATION PWA */}
              <FadeIn delay={0.25} y={16} className="w-full">
                <div className="flex flex-wrap items-center gap-3 w-full">
                  <Link
                    href="/recherche"
                    className="btn-shimmer inline-flex items-center justify-center gap-2 bg-quasi-noir hover:bg-indigo-principal text-white font-bold px-5 py-3.5 rounded-2xl shadow-md hover:-translate-y-0.5 transition-all text-sm"
                  >
                    <Search className="w-4 h-4 text-safran-accent" />
                    Explorer toutes les annonces
                  </Link>
                  <Link
                    href="/mes-annonces/nouveau"
                    className="btn-shimmer inline-flex items-center justify-center gap-2 bg-safran-accent hover:bg-amber-400 text-quasi-noir font-black px-5 py-3.5 rounded-2xl shadow-md shadow-safran-accent/25 hover:-translate-y-0.5 transition-all text-sm"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Propriétaire : Publier gratuitement
                  </Link>
                  <BoutonInstaller />
                </div>
              </FadeIn>
            </div>

            {/* Colonne de droite - Scène 3D / Cartes flottantes haute classe */}
            <div className="lg:col-span-5 relative hidden lg:block">
              <FadeIn delay={0.18} x={24} y={0}>
                <div className="relative">
                  {/* Carte flottante supérieure gauche : Notification WhatsApp en direct */}
                  <FloatingCard
                    amplitude={7}
                    duration={4.6}
                    className="absolute -left-10 top-10 z-20 glass px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 max-w-60"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-md">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-black text-quasi-noir leading-tight">
                        WhatsApp Direct
                      </p>
                      <p className="text-[10px] text-ardoise-gris truncate mt-0.5">
                        Vidéo &amp; visite sans intermédiaire
                      </p>
                    </div>
                  </FloatingCard>

                  {/* Badge flottant supérieur droit : 100% Gratuit */}
                  <FloatingCard
                    amplitude={6}
                    duration={5.4}
                    delay={0.8}
                    className="absolute -right-5 -top-4 z-20 bg-linear-to-r from-emeraude to-teal-600 text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2"
                  >
                    <Gift className="w-4 h-4 text-amber-200" />
                    <span className="text-xs font-black tracking-wide">100 % Gratuit au Sénégal</span>
                  </FloatingCard>

                  {/* Photo principale encadrée */}
                  <div className="relative w-full aspect-4/5 rounded-[38px] overflow-hidden shadow-2xl shadow-indigo-principal/20 bg-white group ring-4 ring-white">
                    <Image
                      src="/images/demo/dakar-almadies-villa.jpg"
                      alt="Villa moderne aux Almadies, Dakar"
                      fill
                      priority
                      className="object-cover transition-transform duration-1000 ease-out group-hover:scale-108"
                    />

                    <div className="absolute inset-0 bg-linear-to-t from-quasi-noir/90 via-quasi-noir/20 to-transparent" />

                    {/* Badge propriétaire vérifié */}
                    <div className="absolute top-5 left-5">
                      <span className="bg-white/95 backdrop-blur-md text-quasi-noir text-[11px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
                        <CheckCircle2 className="w-4 h-4 text-emeraude" /> Propriétaire Vérifié
                      </span>
                    </div>

                    {/* Carte d'aperçu en bas */}
                    <div className="absolute bottom-5 left-5 right-5">
                      <div className="glass p-5 rounded-3xl shadow-2xl">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-principal bg-indigo-50 px-2.5 py-0.5 rounded-full">
                                À Louer • Appartement
                              </span>
                              <span className="text-[10px] font-black text-amber-800 bg-safran-accent/25 px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Star className="w-3 h-3 fill-safran-accent text-safran-accent" /> Vedette
                              </span>
                            </div>
                            <h3 className="text-lg font-black text-quasi-noir leading-snug mt-1.5">
                              Appartement 2 Chambres + Salon
                            </h3>
                            <div className="flex items-center gap-1.5 text-ardoise-gris text-xs mt-1 font-semibold">
                              <MapPin className="w-3.5 h-3.5 text-safran-accent" /> Sacré-Cœur / Keur Massar, Dakar
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-3.5 mt-3 border-t border-slate-200/80">
                          <div>
                            <div className="text-[10px] uppercase tracking-wider text-ardoise-gris font-bold">
                              Loyer mensuel
                            </div>
                            <div className="text-2xl font-black text-indigo-principal">
                              150 000 <span className="text-xs font-black text-quasi-noir">FCFA</span>
                            </div>
                          </div>
                          <Link
                            href="/recherche"
                            className="btn-shimmer px-4 py-2.5 bg-indigo-principal text-white rounded-xl text-xs font-black hover:bg-indigo-800 flex items-center gap-1.5 transition-colors shadow-md"
                          >
                            Explorer <ArrowRight className="w-4 h-4 text-safran-accent" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>

          {/* BANDEAU CHIFFRES & VALEURS ANIMÉS */}
          <StaggerGroup
            stagger={0.09}
            className="mt-14 pt-8 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <StaggerItem>
              <div className="flex items-center gap-3.5 bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-principal flex items-center justify-center shrink-0 font-display font-black text-lg">
                  <AnimatedNumber value={14} />
                </div>
                <div>
                  <p className="font-bold text-quasi-noir text-sm">Régions couvertes</p>
                  <p className="text-xs text-ardoise-gris">Dakar, Thiès, Mbour, Saint-Louis...</p>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="flex items-center gap-3.5 bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-emeraude/15 text-emeraude flex items-center justify-center shrink-0 font-display font-black text-lg">
                  <AnimatedNumber value={0} suffix=" F" />
                </div>
                <div>
                  <p className="font-bold text-quasi-noir text-sm">100 % Gratuit</p>
                  <p className="text-xs text-ardoise-gris">Annonces &amp; outils pro sans frais</p>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="flex items-center gap-3.5 bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-[#25D366]/15 text-[#25D366] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-quasi-noir text-sm">WhatsApp Direct</p>
                  <p className="text-xs text-ardoise-gris">Appelez ou demandez une vidéo en 1 clic</p>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="flex items-center gap-3.5 bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="w-12 h-12 rounded-2xl bg-safran-accent/20 text-amber-700 flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-quasi-noir text-sm">Quittances Officielles</p>
                  <p className="text-xs text-ardoise-gris">Reçus de loyer avec cachet sur WhatsApp</p>
                </div>
              </div>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      {/* SECTION ANNONCES EN DIRECT (Apparition en cascade au scroll) */}
      {biensRecents.length > 0 && (
        <section className="py-18 bg-sable-fond">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <FadeIn>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <span className="inline-flex items-center gap-1.5 bg-safran-accent/20 text-amber-900 font-black px-3.5 py-1 rounded-full text-xs uppercase tracking-wider mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" /> En ligne maintenant
                  </span>
                  <h2 className="font-display text-2xl sm:text-4xl font-black text-quasi-noir">
                    Dernières pépites au Sénégal
                  </h2>
                  <p className="text-ardoise-gris text-sm sm:text-base mt-1">
                    Découvrez les logements et terrains récemment publiés par les propriétaires.
                  </p>
                </div>
                <Link
                  href="/recherche"
                  className="inline-flex items-center gap-2 bg-white hover:bg-indigo-principal text-indigo-principal hover:text-white border border-indigo-principal/20 font-black px-5 py-3 rounded-2xl text-sm transition-all shadow-xs w-fit group"
                >
                  Voir les {tousLesBiens.length} annonces{' '}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </FadeIn>

            <StaggerGroup stagger={0.08} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {biensRecents.map((bien) => (
                <StaggerItem key={bien.id} className="h-full">
                  <CarteAnnonce bien={bien} />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {/* SECTION CARTE GPS INTERACTIVE (Accessible immédiatement sur mobile et ordinateur) */}
      {tousLesBiens.length > 0 && <HomeCarteSection biens={tousLesBiens} />}

      {/* SECTION AIMANT PROPRIÉTAIRES : CE QUE CHERCHENT LES LOCATAIRES EN CE MOMENT */}
      {demandesRecentes.length > 0 && (
        <section className="py-16 bg-sable-fond border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
            <FadeIn>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="inline-block bg-indigo-principal/10 text-indigo-principal font-black px-3 py-1 rounded-full text-xs uppercase tracking-wider mb-2">
                    Demandes actives au Sénégal
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
                    Ce que cherchent les locataires en ce moment
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/recherches-locataires#publier"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white text-xs font-black shadow-xs transition-colors"
                  >
                    <PlusCircle className="w-4 h-4 text-safran-accent" />
                    Déposer ma recherche
                  </Link>
                  <Link
                    href="/recherches-locataires"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-indigo-50 text-quasi-noir border border-slate-200 text-xs font-black transition-colors"
                  >
                    Voir toutes les demandes <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </FadeIn>

            <StaggerGroup stagger={0.08} className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {demandesRecentes.map((d) => (
                <StaggerItem key={d.id}>
                  <Link
                    href="/recherches-locataires"
                    className="block bg-white rounded-3xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-md hover:border-indigo-principal/30 transition-all h-full"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="bg-indigo-50 text-indigo-principal text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                        {d.transaction === 'location' ? 'Location' : 'Achat'} • {d.typeBien}
                      </span>
                      <span className="text-xs font-black text-indigo-principal">
                        {d.budgetMax.toLocaleString('fr-FR')} F
                        {d.transaction === 'location' ? '/mois' : ''}
                      </span>
                    </div>
                    <p className="font-display font-black text-quasi-noir text-base flex items-center gap-1.5 mb-1.5">
                      <MapPin className="w-4 h-4 text-safran-accent shrink-0" />
                      <span className="truncate">{d.zone}</span>
                    </p>
                    {d.precision && (
                      <p className="text-xs text-ardoise-gris line-clamp-2 mb-3">{d.precision}</p>
                    )}
                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                      <span className="text-quasi-noir">{d.prenomNom}</span>
                      <span className="text-indigo-principal">Contacter →</span>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {/* QUE CHERCHEZ-VOUS ? (Cartes Bento animées + Villes du Sénégal) */}
      <section className="py-18 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center mb-12">
            <span className="inline-block bg-indigo-50 text-indigo-principal font-black px-3.5 py-1 rounded-full text-xs uppercase tracking-wider mb-2">
              Explorer par besoin
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-black text-quasi-noir">
              Que cherchez-vous aujourd&apos;hui ?
            </h2>
            <p className="text-ardoise-gris mt-1.5 text-base">
              Appuyez sur une catégorie ou choisissez directement votre ville
            </p>
          </FadeIn>

          <StaggerGroup stagger={0.09} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                name: 'Appartements, Chambres & Studios',
                sub: 'Chambre simple, chambre-salon, F2, F3, F4...',
                href: '/recherche?type=appartement',
                icon: Building2,
                badge: 'Le plus demandé',
                img: '/images/demo/dakar-sacrecoeur-salon.jpg',
              },
              {
                name: 'Maisons & Villas',
                sub: 'Maisons familiales à louer ou acheter',
                href: '/recherche?type=maison',
                icon: Home,
                badge: 'Location & Vente',
                img: '/images/demo/keur-massar-maison.jpg',
              },
              {
                name: 'Terrains à vendre',
                sub: 'Titre foncier, bail ou délibération',
                href: '/recherche?type=terrain',
                icon: MapPin,
                badge: 'Investissement',
                img: '/images/demo/diamniadio-terrain.jpg',
              },
              {
                name: 'Carte GPS interactive',
                sub: 'Repérez les biens quartier par quartier',
                href: '#carte-interactive',
                icon: Search,
                badge: 'Vue Carte',
                img: '/images/demo/saly-villa-piscine.jpg',
              },
            ].map((cat) => (
              <StaggerItem key={cat.name}>
                <InteractiveCard lift={-8}>
                  <Link href={cat.href} className="block">
                    <div className="relative h-56 rounded-3xl overflow-hidden group shadow-md cursor-pointer ring-1 ring-black/5">
                      <div className="absolute inset-0 bg-slate-900">
                        <Image
                          src={cat.img}
                          alt={cat.name}
                          fill
                          className="object-cover opacity-70 group-hover:opacity-55 transition-all duration-700 ease-out group-hover:scale-110"
                        />
                      </div>
                      <div className="absolute top-3.5 left-3.5">
                        <span className="bg-white/95 backdrop-blur-md text-quasi-noir text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-xs">
                          {cat.badge}
                        </span>
                      </div>
                      <div className="absolute inset-0 bg-linear-to-t from-quasi-noir/95 via-quasi-noir/35 to-transparent p-5 flex flex-col justify-end">
                        <div className="flex items-center gap-2.5 mb-1.5">
                          <div className="bg-safran-accent text-quasi-noir p-2 rounded-xl shrink-0 shadow-sm group-hover:scale-110 transition-transform">
                            <cat.icon className="w-5 h-5" />
                          </div>
                          <span className="font-display font-black text-white text-lg leading-tight">
                            {cat.name}
                          </span>
                        </div>
                        <p className="text-white/80 text-xs font-medium pl-0.5">{cat.sub}</p>
                      </div>
                    </div>
                  </Link>
                </InteractiveCard>
              </StaggerItem>
            ))}
          </StaggerGroup>

          {/* Raccourcis par villes du Sénégal */}
          <FadeIn delay={0.15} className="mt-12 pt-10 border-t border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <p className="text-sm font-black text-quasi-noir uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-principal" />
                Chercher par ville ou zone au Sénégal
              </p>
              <Link href="/recherche" className="text-xs font-bold text-indigo-principal hover:underline">
                Explorer toute la carte du Sénégal →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {VILLES_POPULAIRES.map((v) => (
                <Link
                  key={v.nom}
                  href={`/recherche?ville=${encodeURIComponent(v.query || v.nom)}`}
                  className="p-3 rounded-2xl bg-sable-fond hover:bg-indigo-principal hover:text-white border border-slate-200/80 hover:border-indigo-principal transition-all duration-300 group shadow-2xs hover:shadow-lg hover:-translate-y-0.5 flex items-center gap-3.5"
                >
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 ring-2 ring-white shadow-xs">
                    <Image
                      src={v.img}
                      alt={v.nom}
                      fill
                      className="object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-extrabold text-quasi-noir group-hover:text-white text-sm sm:text-base flex items-center justify-between gap-1">
                      <span className="truncate">{v.nom}</span>
                      <ArrowRight className="w-4 h-4 text-indigo-principal group-hover:text-safran-accent opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </p>
                    <p className="text-xs text-ardoise-gris group-hover:text-indigo-100 truncate mt-0.5">
                      {v.quartier}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* SECTION : COMMENT ÇA MARCHE ? (Parcours 1 - 2 - 3 animé) */}
      <section id="comment-ca-marche" className="py-20 bg-sable-fond relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeIn className="text-center max-w-3xl mx-auto mb-14">
            <span className="inline-block bg-indigo-principal/10 text-indigo-principal font-black px-4 py-1.5 rounded-full text-xs uppercase tracking-wider mb-3">
              Simple &amp; Transparent
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-quasi-noir">
              Comment utiliser TrouveTonAppart ?
            </h2>
            <p className="text-ardoise-gris text-base sm:text-lg mt-2">
              Conçu pour que tout le monde au Sénégal puisse l&apos;utiliser facilement en 3 étapes.
            </p>
          </FadeIn>

          <StaggerGroup stagger={0.12} className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {/* Ligne de liaison sur desktop */}
            <div className="hidden md:block absolute top-14 left-[18%] right-[18%] h-0.5 bg-linear-to-r from-indigo-principal/25 via-[#25D366]/35 to-safran-accent/40 pointer-events-none" />

            <StaggerItem>
              <InteractiveCard className="h-full">
                <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-shadow relative h-full">
                  <div className="w-13 h-13 rounded-2xl bg-indigo-principal text-white font-display font-black text-xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-principal/25">
                    1
                  </div>
                  <h3 className="font-display text-xl font-black text-quasi-noir mb-2.5">
                    Choisissez le quartier et le budget
                  </h3>
                  <p className="text-ardoise-gris text-sm sm:text-base leading-relaxed">
                    Parcourez les photos réelles des chambres, appartements, villas ou terrains à Dakar, Keur Massar, Thiès, Mbour et partout au Sénégal.
                  </p>
                </div>
              </InteractiveCard>
            </StaggerItem>

            <StaggerItem>
              <InteractiveCard className="h-full">
                <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-shadow relative h-full">
                  <div className="w-13 h-13 rounded-2xl bg-[#25D366] text-white font-display font-black text-xl flex items-center justify-center mb-6 shadow-lg shadow-[#25D366]/25">
                    2
                  </div>
                  <h3 className="font-display text-xl font-black text-quasi-noir mb-2.5">
                    Appelez ou écrivez sur WhatsApp
                  </h3>
                  <p className="text-ardoise-gris text-sm sm:text-base leading-relaxed">
                    Discutez directement avec le <strong>propriétaire ou gérant</strong> sur WhatsApp et demandez même une vidéo de la maison en 1 clic avant de bouger.
                  </p>
                </div>
              </InteractiveCard>
            </StaggerItem>

            <StaggerItem>
              <InteractiveCard className="h-full">
                <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-shadow relative h-full">
                  <div className="w-13 h-13 rounded-2xl bg-safran-accent text-quasi-noir font-display font-black text-xl flex items-center justify-center mb-6 shadow-lg shadow-safran-accent/30">
                    3
                  </div>
                  <h3 className="font-display text-xl font-black text-quasi-noir mb-2.5">
                    Visitez et emménagez en confiance
                  </h3>
                  <p className="text-ardoise-gris text-sm sm:text-base leading-relaxed">
                    Le prix du loyer est clair dès le départ. Plus de déplacements inutiles sous le soleil ni de mauvaises surprises.
                  </p>
                </div>
              </InteractiveCard>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      {/* SECTION PROPRIÉTAIRES & BAILLEURS : Gestion Locative + Quittance Flottante */}
      <section
        id="fonctionnalites"
        className="py-22 bg-linear-to-br from-indigo-principal via-[#17207A] to-quasi-noir text-white relative overflow-hidden"
      >
        <div className="absolute -top-28 -right-24 w-110 h-110 bg-safran-accent/20 rounded-full blur-[130px] pointer-events-none animate-aurora" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emeraude/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <FadeIn className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-2 bg-safran-accent text-quasi-noir font-black px-4 py-1.5 rounded-full text-xs uppercase tracking-wider shadow-lg">
                <Gift className="w-3.5 h-3.5" /> Espace Propriétaire &amp; Agence : 100 % Gratuit
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-black leading-tight">
                Propriétaires &amp; Bailleurs : remplacez le carnet papier par un outil de prestige.
              </h2>
              <p className="text-indigo-100 text-base sm:text-lg leading-relaxed max-w-2xl">
                Que vous gériez une chambre à Keur Massar, un appartement à Dakar ou 40 lots en agence, publiez vos annonces et gérez tous vos loyers gratuitement depuis votre téléphone.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bg-white/10 hover:bg-white/15 transition-colors backdrop-blur-sm border border-white/15 p-5 rounded-2xl">
                  <Home className="w-6 h-6 text-safran-accent mb-2.5" />
                  <h3 className="font-bold text-base mb-1">1. Annonces illimitées</h3>
                  <p className="text-xs text-indigo-100 leading-relaxed">
                    Ajoutez vos photos et le prix en FCFA gratuitement, sans aucune limite de biens.
                  </p>
                </div>
                <div className="bg-white/10 hover:bg-white/15 transition-colors backdrop-blur-sm border border-white/15 p-5 rounded-2xl">
                  <Wallet className="w-6 h-6 text-emeraude mb-2.5" />
                  <h3 className="font-bold text-base mb-1">2. Suivi des loyers</h3>
                  <p className="text-xs text-indigo-100 leading-relaxed">
                    Voyez en un coup d&apos;œil qui a payé et envoyez un rappel WhatsApp poli en 1 clic.
                  </p>
                </div>
                <div className="bg-white/10 hover:bg-white/15 transition-colors backdrop-blur-sm border border-white/15 p-5 rounded-2xl">
                  <FileCheck2 className="w-6 h-6 text-safran-accent mb-2.5" />
                  <h3 className="font-bold text-base mb-1">3. Quittance officielle</h3>
                  <p className="text-xs text-indigo-100 leading-relaxed">
                    Générez un vrai reçu officiel avec cachet numérique à envoyer sur WhatsApp.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-3">
                <Link
                  href="/signup"
                  className="btn-shimmer px-7 py-4 bg-safran-accent hover:bg-amber-400 text-quasi-noir font-black rounded-2xl transition-all shadow-xl text-center text-sm sm:text-base"
                >
                  Créer mon compte gratuit (+221)
                </Link>
                <Link
                  href="/login"
                  className="px-7 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl border border-white/20 transition-colors text-center text-sm sm:text-base"
                >
                  Accéder à mon espace propriétaire
                </Link>
              </div>
            </FadeIn>

            {/* Aperçu visuel flottant d'un Reçu Officiel de Loyer */}
            <FadeIn delay={0.18} className="lg:col-span-5">
              <FloatingCard amplitude={8} duration={5.5}>
                <div className="bg-white text-quasi-noir rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-white/25 relative overflow-hidden">
                  <div className="flex h-1.5 w-full rounded-full overflow-hidden mb-5">
                    <div className="flex-1 bg-[#00853F]" />
                    <div className="flex-1 bg-[#FDEF42]" />
                    <div className="flex-1 bg-[#E31B23]" />
                  </div>
                  <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-ardoise-gris">
                        République du Sénégal • Gestion Locative
                      </p>
                      <h4 className="font-display font-black text-lg text-quasi-noir">
                        Quittance Officielle de Loyer
                      </h4>
                    </div>
                    <span className="bg-emeraude/15 text-emeraude text-xs font-black px-3 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> LOYER PAYÉ
                    </span>
                  </div>

                  <div className="my-5 bg-sable-fond p-4 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold text-ardoise-gris uppercase">Montant acquitté</p>
                      <p className="font-display text-2xl sm:text-3xl font-black text-indigo-principal">
                        125 000 FCFA
                      </p>
                      <p className="text-[11px] text-emeraude font-bold mt-0.5">
                        ✓ Reste à payer : 0 FCFA (Soldé)
                      </p>
                    </div>
                    <div className="border-2 border-emeraude text-emeraude font-black text-[10px] uppercase px-3 py-1.5 rounded-lg -rotate-6 shadow-2xs shrink-0">
                      QUITTANCE ACQUITTÉE
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-ardoise-gris pt-2">
                    <span className="flex items-center gap-1.5 font-semibold text-quasi-noir">
                      <ShieldCheck className="w-4 h-4 text-indigo-principal" /> Partage WhatsApp &amp; PDF en 1 clic
                    </span>
                    <span className="font-black text-emeraude bg-emeraude/10 px-2.5 py-1 rounded-full">
                      100 % Gratuit
                    </span>
                  </div>
                </div>
              </FloatingCard>
            </FadeIn>
          </div>
        </div>
      </section>
    </div>
  )
}
