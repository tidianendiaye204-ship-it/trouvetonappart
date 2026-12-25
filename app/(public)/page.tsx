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
  Phone,
  PlusCircle,
} from 'lucide-react'
import HomeSearchBar from '@/components/HomeSearchBar'
import BoutonInstaller from '@/components/BoutonInstaller'
import CarteAnnonce from '@/components/CarteAnnonce'
import { searchBiensPubliques } from '@/lib/services/bien.service'

const VILLES_POPULAIRES = [
  { nom: 'Dakar', quartier: 'Plateau, Almadies, Yoff, Mermoz, Sacré-Cœur...' },
  { nom: 'Keur Massar', quartier: 'Jaxaay, Parcelles, Tivaouane Peulh, Ainoumady...' },
  { nom: 'Pikine & Guédiawaye', query: 'Pikine', quartier: 'Hamo, Golf Sud, Dalifort, Fass Mbao...' },
  { nom: 'Rufisque & Diamniadio', query: 'Rufisque', quartier: 'Cité Tacko, Zac Mbao, Kounoune, Diamniadio...' },
  { nom: 'Thiès', quartier: 'Mbour 1, Hersent, Randoulène, Nguinth...' },
  { nom: 'Mbour & Saly', query: 'Saly', quartier: 'Saly Portudal, Ngaparou, Somone, Mbour...' },
  { nom: 'Saint-Louis', quartier: 'Sor, Île, Bango, Ngallèle...' },
  { nom: 'Touba & Régions', query: 'Touba', quartier: 'Touba, Kaolack, Ziguinchor, Kolda...' },
]

export default async function LandingPage() {
  // Récupérer les dernières annonces publiées pour les afficher directement sur l'accueil
  const biensRecents = (await searchBiensPubliques()).slice(0, 6)

  return (
    <div className="flex flex-col bg-sable-fond min-h-screen font-body overflow-hidden">
      {/* HERO SECTION - Lumineux, chaleureux et aux couleurs de la marque */}
      <section className="relative pt-28 lg:pt-36 pb-16 sm:pb-24 overflow-hidden bg-linear-to-b from-indigo-50/70 via-white to-sable-fond border-b border-slate-200/70">
        {/* Halos décoratifs Bleu Roi & Or Solaire */}
        <div className="absolute -top-24 right-0 w-130 h-130 bg-indigo-principal/10 rounded-full blur-[110px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-110 h-110 bg-safran-accent/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Colonne de gauche */}
            <div className="lg:col-span-7 flex flex-col items-start animate-fade-up">
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-indigo-principal/15 shadow-xs mb-6">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emeraude opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emeraude"></span>
                </span>
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-principal">
                  🇸🇳 Immobilier au Sénégal • Direct Propriétaire & Vérifié
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-quasi-noir leading-[1.08] mb-6">
                Trouvez votre logement au Sénégal,{' '}
                <span className="text-indigo-principal underline decoration-safran-accent decoration-4 underline-offset-8">
                  en toute confiance.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-quasi-noir/80 mb-8 max-w-2xl leading-relaxed font-medium">
                Chambres, studios, appartements, villas ou terrains à <strong>Dakar, Keur Massar, Thiès, Mbour</strong> et partout au Sénégal. Voyez les vraies photos, le prix en <strong>FCFA</strong> et discutez directement sur <strong>WhatsApp</strong>.
              </p>

              {/* BARRE DE RECHERCHE MULTI-CRITÈRES */}
              <div className="w-full mb-7">
                <HomeSearchBar />
              </div>

              {/* BOUTONS D'ACTION RAPIDE + INSTALLATION PWA */}
              <div className="flex flex-wrap items-center gap-3 w-full">
                <Link
                  href="/recherche"
                  className="inline-flex items-center justify-center gap-2 bg-quasi-noir hover:bg-indigo-principal text-white font-bold px-5 py-3 rounded-2xl shadow-sm transition-all text-sm"
                >
                  <Search className="w-4 h-4 text-safran-accent" />
                  Explorer toutes les annonces
                </Link>
                <Link
                  href="/mes-annonces/nouveau"
                  className="inline-flex items-center justify-center gap-2 bg-safran-accent hover:bg-amber-400 text-quasi-noir font-black px-5 py-3 rounded-2xl shadow-sm transition-all text-sm"
                >
                  <PlusCircle className="w-4 h-4" />
                  Propriétaire : Publier gratuitement (Illimité)
                </Link>
                <BoutonInstaller />
              </div>
            </div>

            {/* Colonne de droite - Carte visuelle premium */}
            <div className="lg:col-span-5 relative hidden lg:block">
              <div className="relative w-full aspect-4/5 rounded-[36px] overflow-hidden shadow-2xl shadow-indigo-principal/15 bg-white group ring-4 ring-white">
                <Image
                  src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1400&auto=format&fit=crop"
                  alt="Maison moderne au Sénégal"
                  fill
                  priority
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-linear-to-t from-quasi-noir/85 via-quasi-noir/20 to-transparent" />

                {/* Badges flottants en haut */}
                <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2">
                  <span className="bg-emeraude text-white text-xs font-black uppercase tracking-wider px-3.5 py-2 rounded-full flex items-center gap-1.5 shadow-lg">
                    <CheckCircle2 className="w-4 h-4" /> Propriétaire Vérifié
                  </span>
                  <span className="bg-safran-accent text-quasi-noir text-xs font-black uppercase tracking-wider px-3.5 py-2 rounded-full shadow-lg">
                    ⭐ En 1ère page
                  </span>
                </div>

                {/* Carte d'aperçu en bas */}
                <div className="absolute bottom-5 left-5 right-5">
                  <div className="glass p-5 rounded-3xl shadow-xl">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-[11px] font-black uppercase tracking-wider text-indigo-principal bg-indigo-50 px-2.5 py-0.5 rounded-full">
                          À Louer • Appartement
                        </span>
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
                        className="px-4 py-2.5 bg-indigo-principal text-white rounded-xl text-xs font-black hover:bg-indigo-800 flex items-center gap-1.5 transition-colors shadow-md"
                      >
                        Voir les annonces <ArrowRight className="w-4 h-4 text-safran-accent" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BANDEAU DE CONFIANCE EN 3 POINTS */}
          <div className="mt-12 pt-8 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-3.5 bg-white p-4 rounded-2xl border border-slate-200/70 shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-principal flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-quasi-noir text-sm">Annonces Vérifiées</p>
                <p className="text-xs text-ardoise-gris">Prix réels en FCFA & propriétaires contrôlés</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 bg-white p-4 rounded-2xl border border-slate-200/70 shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-[#25D366]/15 text-[#25D366] flex items-center justify-center shrink-0">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-quasi-noir text-sm">Contact Direct WhatsApp</p>
                <p className="text-xs text-ardoise-gris">Appelez ou demandez une vidéo en 1 clic</p>
              </div>
            </div>
            <div className="flex items-center gap-3.5 bg-white p-4 rounded-2xl border border-slate-200/70 shadow-2xs">
              <div className="w-11 h-11 rounded-xl bg-safran-accent/20 text-amber-700 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-quasi-noir text-sm">Gestion & Reçus de Loyer</p>
                <p className="text-xs text-ardoise-gris">100 % gratuit pour tous les propriétaires</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION ANNONCES EN DIRECT (Si des biens sont publiés dans la base) */}
      {biensRecents.length > 0 && (
        <section className="py-16 bg-sable-fond">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="inline-flex items-center gap-1.5 bg-safran-accent/20 text-amber-900 font-black px-3.5 py-1 rounded-full text-xs uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Disponibles maintenant
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-black text-quasi-noir">
                  Dernières annonces au Sénégal
                </h2>
                <p className="text-ardoise-gris text-sm sm:text-base mt-1">
                  Cliquez sur un bien pour voir toutes les photos et contacter le propriétaire.
                </p>
              </div>
              <Link
                href="/recherche"
                className="inline-flex items-center gap-2 bg-white hover:bg-indigo-principal text-indigo-principal hover:text-white border border-indigo-principal/20 font-black px-5 py-3 rounded-2xl text-sm transition-all shadow-xs w-fit"
              >
                Voir toutes les annonces <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {biensRecents.map((bien) => (
                <CarteAnnonce key={bien.id} bien={bien} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* QUE CHERCHEZ-VOUS ? (Cartes de catégories + Villes du Sénégal) */}
      <section className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="inline-block bg-indigo-50 text-indigo-principal font-black px-3.5 py-1 rounded-full text-xs uppercase tracking-wider mb-2">
              Recherche par catégorie
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-black text-quasi-noir">
              Que cherchez-vous aujourd&apos;hui ?
            </h2>
            <p className="text-ardoise-gris mt-1 text-base">
              Appuyez sur une catégorie ou choisissez directement votre ville
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                name: 'Appartements, Chambres & Studios',
                sub: 'Chambre simple, chambre-salon, F2, F3, F4...',
                href: '/recherche?type=appartement',
                icon: Building2,
                badge: 'Le plus demandé',
                img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=600',
              },
              {
                name: 'Maisons & Villas',
                sub: 'Maisons familiales à louer ou acheter',
                href: '/recherche?type=maison',
                icon: Home,
                badge: 'Location & Vente',
                img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=600',
              },
              {
                name: 'Terrains à vendre',
                sub: 'Titre foncier, bail ou délibération',
                href: '/recherche?type=terrain',
                icon: MapPin,
                badge: 'Investissement',
                img: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=600',
              },
              {
                name: 'Voir la carte interactive',
                sub: 'Repérez les biens quartier par quartier',
                href: '/recherche',
                icon: Search,
                badge: 'Carte GPS',
                img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=600',
              },
            ].map((cat, i) => (
              <Link href={cat.href} key={i}>
                <div className="relative h-52 rounded-3xl overflow-hidden group shadow-md cursor-pointer hover:-translate-y-1.5 transition-all duration-300 ring-1 ring-black/5">
                  <div className="absolute inset-0 bg-slate-900">
                    <Image
                      src={cat.img}
                      alt={cat.name}
                      fill
                      className="object-cover opacity-65 group-hover:opacity-50 transition-all duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="absolute top-3.5 left-3.5">
                    <span className="bg-white/90 backdrop-blur-md text-quasi-noir text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                      {cat.badge}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-linear-to-t from-quasi-noir/90 via-quasi-noir/35 to-transparent p-5 flex flex-col justify-end">
                    <div className="flex items-center gap-2.5 mb-1">
                      <div className="bg-safran-accent text-quasi-noir p-2 rounded-xl shrink-0 shadow-sm">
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
            ))}
          </div>

          {/* Raccourcis par villes du Sénégal */}
          <div className="mt-12 pt-10 border-t border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <p className="text-sm font-black text-quasi-noir uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-principal" />
                Chercher par ville ou zone au Sénégal
              </p>
              <Link href="/recherche" className="text-xs font-bold text-indigo-principal hover:underline">
                Voir toutes les villes →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {VILLES_POPULAIRES.map((v) => (
                <Link
                  key={v.nom}
                  href={`/recherche?ville=${encodeURIComponent(v.query || v.nom)}`}
                  className="p-4 rounded-2xl bg-sable-fond hover:bg-indigo-50/70 border border-slate-200/80 hover:border-indigo-principal/40 transition-all group shadow-2xs"
                >
                  <p className="font-display font-extrabold text-quasi-noir group-hover:text-indigo-principal text-base flex items-center justify-between">
                    {v.nom}
                    <ArrowRight className="w-4 h-4 text-indigo-principal opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                  </p>
                  <p className="text-xs text-ardoise-gris truncate mt-1">{v.quartier}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION : COMMENT ÇA MARCHE ? (Ultra simple, 1 - 2 - 3) */}
      <section id="comment-ca-marche" className="py-20 bg-sable-fond">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="inline-block bg-indigo-principal/10 text-indigo-principal font-black px-4 py-1.5 rounded-full text-xs uppercase tracking-wider mb-3">
              Simple & Rapide
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-quasi-noir">
              Comment utiliser TrouveTonAppart ?
            </h2>
            <p className="text-ardoise-gris text-base sm:text-lg mt-2">
              Pas besoin d&apos;être un expert en informatique. Tout se fait en 3 étapes sur votre téléphone.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow relative">
              <div className="w-12 h-12 rounded-2xl bg-indigo-principal text-white font-black text-xl flex items-center justify-center mb-5 shadow-md shadow-indigo-principal/20">
                1
              </div>
              <h3 className="font-display text-xl font-black text-quasi-noir mb-2">
                Choisissez le quartier et le budget
              </h3>
              <p className="text-ardoise-gris text-sm sm:text-base leading-relaxed">
                Parcourez les photos des chambres, appartements, villas ou terrains à Dakar, Keur Massar, Thiès, Mbour et partout au Sénégal.
              </p>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow relative">
              <div className="w-12 h-12 rounded-2xl bg-[#25D366] text-white font-black text-xl flex items-center justify-center mb-5 shadow-md shadow-[#25D366]/25">
                2
              </div>
              <h3 className="font-display text-xl font-black text-quasi-noir mb-2">
                Appelez ou écrivez sur WhatsApp
              </h3>
              <p className="text-ardoise-gris text-sm sm:text-base leading-relaxed">
                Un bouton vert vous connecte directement au <strong>WhatsApp du propriétaire</strong> pour poser vos questions ou demander une vidéo avant de vous déplacer.
              </p>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow relative">
              <div className="w-12 h-12 rounded-2xl bg-safran-accent text-quasi-noir font-black text-xl flex items-center justify-center mb-5 shadow-md shadow-safran-accent/30">
                3
              </div>
              <h3 className="font-display text-xl font-black text-quasi-noir mb-2">
                Visitez et emménagez sans stress
              </h3>
              <p className="text-ardoise-gris text-sm sm:text-base leading-relaxed">
                Le prix du loyer est affiché clairement dès le départ. Fini les déplacements inutiles sous le soleil et les mauvaises surprises.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION PROPRIÉTAIRES & BAILLEURS : Gestion des loyers + Quittance Officielle */}
      <section id="fonctionnalites" className="py-20 bg-linear-to-br from-indigo-principal via-[#17207A] to-quasi-noir text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-safran-accent/20 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-2 bg-safran-accent text-quasi-noir font-black px-4 py-1.5 rounded-full text-xs uppercase tracking-wider">
                🎁 Espace Propriétaire : 100 % Gratuit actuellement
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-black leading-tight">
                Propriétaires & Bailleurs : gérez vos maisons et loyers sans carnet papier.
              </h2>
              <p className="text-indigo-100 text-base sm:text-lg leading-relaxed max-w-2xl">
                Que vous ayez une chambre à Keur Massar, un appartement à Dakar ou un immeuble entier, TrouveTonAppart remplace le cahier de loyer perdu par un tableau de bord simple sur votre téléphone.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bg-white/10 backdrop-blur-sm border border-white/15 p-5 rounded-2xl">
                  <Home className="w-6 h-6 text-safran-accent mb-2.5" />
                  <h3 className="font-bold text-base mb-1">1. Publiez en 2 min</h3>
                  <p className="text-xs text-indigo-100 leading-relaxed">
                    Ajoutez vos photos et le prix en FCFA. Publication 100 % gratuite et illimitée.
                  </p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm border border-white/15 p-5 rounded-2xl">
                  <Wallet className="w-6 h-6 text-emeraude mb-2.5" />
                  <h3 className="font-bold text-base mb-1">2. Suivez vos loyers</h3>
                  <p className="text-xs text-indigo-100 leading-relaxed">
                    Voyez qui a payé ce mois-ci et envoyez un rappel WhatsApp poli en 1 clic.
                  </p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm border border-white/15 p-5 rounded-2xl">
                  <FileCheck2 className="w-6 h-6 text-safran-accent mb-2.5" />
                  <h3 className="font-bold text-base mb-1">3. Reçu officiel</h3>
                  <p className="text-xs text-indigo-100 leading-relaxed">
                    Générez une vraie Quittance de Loyer avec cachet et partagez-la sur WhatsApp.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-3">
                <Link
                  href="/signup"
                  className="px-7 py-4 bg-safran-accent hover:bg-amber-400 text-quasi-noir font-black rounded-2xl transition-all shadow-lg text-center text-sm sm:text-base"
                >
                  Créer mon compte propriétaire (+221)
                </Link>
                <Link
                  href="/login"
                  className="px-7 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl border border-white/20 transition-colors text-center text-sm sm:text-base"
                >
                  J&apos;ai déjà un compte
                </Link>
              </div>
            </div>

            {/* Aperçu visuel d'un Reçu Officiel de Loyer */}
            <div className="lg:col-span-5">
              <div className="bg-white text-quasi-noir rounded-3xl p-6 sm:p-7 shadow-2xl border-4 border-white/20 relative overflow-hidden">
                <div className="flex h-1.5 w-full rounded-full overflow-hidden mb-5">
                  <div className="flex-1 bg-[#00853F]" />
                  <div className="flex-1 bg-[#FDEF42]" />
                  <div className="flex-1 bg-[#E31B23]" />
                </div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-ardoise-gris">
                      République du Sénégal • Quittance
                    </p>
                    <h4 className="font-display font-black text-lg text-quasi-noir">
                      Reçu Officiel de Loyer
                    </h4>
                  </div>
                  <span className="bg-emeraude/15 text-emeraude text-xs font-black px-3 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> LOYER PAYÉ
                  </span>
                </div>

                <div className="my-5 bg-sable-fond p-4 rounded-2xl border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-ardoise-gris uppercase">Montant acquitté</p>
                    <p className="font-display text-2xl font-black text-indigo-principal">125 000 FCFA</p>
                    <p className="text-[11px] text-ardoise-gris mt-0.5">Reste à payer : 0 FCFA (Soldé)</p>
                  </div>
                  <div className="border-2 border-emeraude text-emeraude font-black text-[10px] uppercase px-2.5 py-1.5 rounded-lg -rotate-6">
                    QUITTANCE ACQUITTÉE
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-ardoise-gris pt-2">
                  <span>📱 Envoyé en 1 clic sur WhatsApp</span>
                  <span className="font-bold text-indigo-principal">Inclus gratuitement</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
