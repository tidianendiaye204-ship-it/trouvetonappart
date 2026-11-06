import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Search, ArrowRight, ShieldCheck, Home, Building2, CheckCircle2, PhoneCall, MessageCircle, FileCheck2, Wallet, Sparkles, HelpCircle } from 'lucide-react'
import HomeSearchBar from '@/components/HomeSearchBar'
import BoutonInstaller from '@/components/BoutonInstaller'

const VILLES_POPULAIRES = [
    { nom: 'Dakar', quartier: 'Plateau, Almadies, Yoff, Mermoz...' },
    { nom: 'Keur Massar', quartier: 'Jaxaay, Parcelles, Tivaouane Peulh...' },
    { nom: 'Pikine & Guédiawaye', query: 'Pikine', quartier: 'Hamo, Golf, Dalifort...' },
    { nom: 'Rufisque & Diamniadio', query: 'Rufisque', quartier: 'Cité Tacko, Zac Mbao, Diamniadio...' },
    { nom: 'Thiès', quartier: 'Mbour 1, Hersent, Randoulène...' },
    { nom: 'Mbour & Saly', query: 'Saly', quartier: 'Saly Portudal, Ngaparou, Somone...' },
    { nom: 'Saint-Louis', quartier: 'Sor, Île, Bango...' },
    { nom: 'Touba & Régions', query: 'Touba', quartier: 'Touba, Kaolack, Ziguinchor...' },
]

export default function LandingPage() {
    return (
        <div className="flex flex-col bg-sable-fond min-h-screen font-body overflow-hidden">
            
            {/* HERO SECTION - Clair, direct et adapté au Sénégal */}
            <section className="relative pt-24 lg:pt-32 pb-16 overflow-hidden">
                {/* Background Shapes animés */}
                <div 
                    className="absolute top-0 right-0 w-150 h-150 bg-indigo-principal/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3 pointer-events-none animate-scale-up"
                />
                <div 
                    className="absolute bottom-0 left-0 w-125 h-125 bg-safran-accent/10 rounded-full blur-[80px] translate-y-1/3 -translate-x-1/4 pointer-events-none animate-scale-up-slow"
                />
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                        
                        {/* Colonne de gauche - Message simple que tout le monde comprend */}
                        <div className="lg:col-span-7 flex flex-col items-start animate-fade-up">
                            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-indigo-principal/20 shadow-sm mb-6">
                                <span className="flex h-2.5 w-2.5 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emeraude opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emeraude"></span>
                                </span>
                                <span className="text-xs font-bold uppercase tracking-wider text-quasi-noir">🇸🇳 Partout au Sénégal · Simple & Sans Arnaque</span>
                            </div>
                            
                            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-quasi-noir leading-[1.1] mb-6">
                                Trouvez votre logement au Sénégal, <span className="text-indigo-principal">facilement.</span>
                            </h1>
                            
                            <p className="text-lg sm:text-xl text-quasi-noir/80 mb-8 max-w-xl leading-relaxed border-l-4 border-safran-accent pl-5 font-medium">
                                Vous cherchez une <strong>chambre</strong>, un <strong>appartement</strong>, une <strong>maison</strong> ou un <strong>terrain</strong> ? Voyez les vraies photos, le prix en FCFA et appelez directement le propriétaire sur <strong>WhatsApp</strong>.
                            </p>

                            {/* BARRE DE RECHERCHE */}
                            <div className="w-full mb-6">
                                <HomeSearchBar />
                            </div>

                            {/* DEUX GROS BOUTONS CLAIRS POUR CEUX QUI NE VEULENT PAS TAPER */}
                            <div className="flex flex-wrap items-center gap-3 w-full mb-6">
                                <Link 
                                    href="/recherche" 
                                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-indigo-principal text-white font-bold px-6 py-3.5 rounded-2xl shadow-md hover:bg-indigo-600 transition-all text-sm sm:text-base"
                                >
                                    <Search className="w-5 h-5" />
                                    Voir toutes les maisons disponibles
                                </Link>
                                <Link 
                                    href="/mes-annonces/nouveau" 
                                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-white border-2 border-quasi-noir text-quasi-noir font-bold px-6 py-3.5 rounded-2xl hover:bg-quasi-noir hover:text-white transition-all text-sm sm:text-base"
                                >
                                    <Home className="w-5 h-5" />
                                    Je suis propriétaire (Publier)
                                </Link>
                            </div>

                            {/* BOUTON INSTALLER L'APPLICATION SUR LE TÉLÉPHONE */}
                            <div className="w-full sm:w-auto self-start">
                                <BoutonInstaller />
                            </div>
                        </div>

                        {/* Colonne de droite - Exemple visuel concret */}
                        <div className="lg:col-span-5 relative hidden lg:block">
                            <div className="relative w-full aspect-4/5 rounded-[40px] overflow-hidden shadow-(--shadow-premium) bg-white group animate-fade-up-slow ring-1 ring-black/5">
                                <Image 
                                    src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop" 
                                    alt="Maison au Sénégal" 
                                    fill 
                                    priority 
                                    className="object-cover transition-transform duration-700 group-hover:scale-105" 
                                />
                                
                                <div className="absolute inset-0 bg-linear-to-t from-quasi-noir/80 via-transparent to-transparent" />
                                
                                <div className="absolute top-6 left-6 bg-emeraude text-white text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full flex items-center gap-2 shadow-lg">
                                    <CheckCircle2 className="w-4 h-4" /> Propriétaire Vérifié
                                </div>

                                <div className="absolute bottom-6 left-6 right-6">
                                    <div className="glass p-5 rounded-3xl shadow-(--shadow-premium)">
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <h3 className="text-lg font-bold text-quasi-noir leading-tight">Appartement 2 Chambres + Salon</h3>
                                                <div className="flex items-center gap-1.5 text-ardoise-gris text-sm mt-1 font-medium">
                                                    <MapPin className="w-4 h-4 text-indigo-principal" /> Sacré-Cœur / Keur Massar, Dakar
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-end justify-between pt-4 mt-3 border-t border-black/10">
                                            <div>
                                                <div className="text-xs uppercase tracking-wider text-ardoise-gris mb-0.5 font-bold">Loyer par mois</div>
                                                <div className="text-2xl font-black text-indigo-principal">150 000 <span className="text-sm font-bold text-quasi-noir">FCFA</span></div>
                                            </div>
                                            <Link href="/recherche" className="px-4 py-2 bg-quasi-noir text-white rounded-xl text-sm font-bold hover:bg-indigo-principal flex items-center gap-1.5 transition-colors">
                                                Voir les photos <ArrowRight className="w-4 h-4" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* QUE CHERCHEZ-VOUS ? (Gros boutons visuels avec les vrais filtres de la base) */}
            <section className="py-12 bg-white border-y border-ardoise-gris/10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-8">
                        <h2 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">Que cherchez-vous aujourd&apos;hui ?</h2>
                        <p className="text-ardoise-gris mt-1 text-base">Appuyez sur une image pour voir les annonces</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { 
                                name: 'Appartements, Chambres & Studios', 
                                sub: 'Chambre simple, studio, F2, F3, F4...', 
                                href: '/recherche?type=appartement', 
                                icon: Building2, 
                                img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?q=80&w=600' 
                            },
                            { 
                                name: 'Maisons & Villas', 
                                sub: 'Maisons familiales à louer ou acheter', 
                                href: '/recherche?type=maison', 
                                icon: Home, 
                                img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=600' 
                            },
                            { 
                                name: 'Terrains à vendre', 
                                sub: 'Terrains avec titre foncier, bail ou délibération', 
                                href: '/recherche?type=terrain', 
                                icon: MapPin, 
                                img: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=600' 
                            },
                            { 
                                name: 'Tout voir sur la carte', 
                                sub: 'Location et vente dans tout le Sénégal', 
                                href: '/recherche', 
                                icon: Search, 
                                img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=600' 
                            },
                        ].map((cat, i) => (
                            <Link href={cat.href} key={i}>
                                <div className="relative h-44 rounded-3xl overflow-hidden group shadow-md cursor-pointer hover:-translate-y-1 transition-transform">
                                    <div className="absolute inset-0 bg-gray-900">
                                        <Image src={cat.img} alt={cat.name} fill className="object-cover opacity-55 group-hover:opacity-40 transition-all duration-500 group-hover:scale-110" />
                                    </div>
                                    <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent p-5 flex flex-col justify-end">
                                        <div className="flex items-center gap-2 mb-1">
                                            <div className="bg-safran-accent text-quasi-noir p-1.5 rounded-lg">
                                                <cat.icon className="w-5 h-5" />
                                            </div>
                                            <span className="font-bold text-white text-lg leading-tight">{cat.name}</span>
                                        </div>
                                        <p className="text-white/80 text-xs font-medium">{cat.sub}</p>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Raccourcis par villes du Sénégal */}
                    <div className="mt-10 pt-8 border-t border-ardoise-gris/10">
                        <p className="text-sm font-bold text-quasi-noir uppercase tracking-wider mb-4 text-center sm:text-left">
                            📍 Chercher directement par ville ou zone au Sénégal :
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {VILLES_POPULAIRES.map((v) => (
                                <Link
                                    key={v.nom}
                                    href={`/recherche?ville=${encodeURIComponent(v.query || v.nom)}`}
                                    className="p-3.5 rounded-2xl bg-sable-fond hover:bg-indigo-50 border border-ardoise-gris/15 hover:border-indigo-principal/40 transition-all group"
                                >
                                    <p className="font-bold text-quasi-noir group-hover:text-indigo-principal text-sm flex items-center justify-between">
                                        {v.nom}
                                        <ArrowRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                                    </p>
                                    <p className="text-xs text-ardoise-gris truncate mt-0.5">{v.quartier}</p>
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
                        <span className="inline-block bg-indigo-principal/10 text-indigo-principal font-bold px-4 py-1.5 rounded-full text-xs uppercase tracking-wider mb-3">
                            Simple comme bonjour
                        </span>
                        <h2 className="font-display text-3xl sm:text-4xl font-black text-quasi-noir">
                            Comment utiliser TrouveTonAppart ?
                        </h2>
                        <p className="text-ardoise-gris text-lg mt-2">
                            Pas besoin de connaître l&apos;informatique. Tout se fait en 3 petites étapes sur votre téléphone.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-8 rounded-3xl border border-ardoise-gris/10 shadow-sm relative">
                            <div className="w-12 h-12 rounded-2xl bg-indigo-principal text-white font-black text-xl flex items-center justify-center mb-5 shadow-md">
                                1
                            </div>
                            <h3 className="font-display text-xl font-bold text-quasi-noir mb-2">
                                Choisissez la ville et le prix
                            </h3>
                            <p className="text-ardoise-gris leading-relaxed">
                                Regardez les photos des chambres, appartements, maisons ou terrains à Dakar, Keur Massar, Thiès, Mbour et partout au Sénégal.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-3xl border border-ardoise-gris/10 shadow-sm relative">
                            <div className="w-12 h-12 rounded-2xl bg-[#25D366] text-white font-black text-xl flex items-center justify-center mb-5 shadow-md">
                                2
                            </div>
                            <h3 className="font-display text-xl font-bold text-quasi-noir mb-2">
                                Appelez ou écrivez sur WhatsApp
                            </h3>
                            <p className="text-ardoise-gris leading-relaxed">
                                Un bouton vert vous permet d&apos;écrire directement sur le <strong>WhatsApp du propriétaire</strong> ou de lui demander une vidéo de la maison avant de vous déplacer.
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-3xl border border-ardoise-gris/10 shadow-sm relative">
                            <div className="w-12 h-12 rounded-2xl bg-safran-accent text-quasi-noir font-black text-xl flex items-center justify-center mb-5 shadow-md">
                                3
                            </div>
                            <h3 className="font-display text-xl font-bold text-quasi-noir mb-2">
                                Visitez et emménagez en confiance
                            </h3>
                            <p className="text-ardoise-gris leading-relaxed">
                                Vous connaissez le prix du loyer dès le départ. Pas de déplacements inutiles sous le soleil et pas de mauvaises surprises.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION : À QUOI SERT CETTE APPLICATION ? (Pour les locataires ET les propriétaires) */}
            <section id="fonctionnalites" className="py-20 relative bg-quasi-noir text-white overflow-hidden">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-indigo-principal/10 blur-[150px] pointer-events-none"></div>
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="mb-14">
                        <span className="text-safran-accent font-bold tracking-widest uppercase text-xs mb-2 block">Pourquoi tout le monde l&apos;utilise au Sénégal ?</span>
                        <h2 className="font-display text-3xl md:text-5xl font-black max-w-3xl leading-tight">
                            Fini les fausses annonces, les déplacements fatigants et les carnets de loyer perdus.
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { 
                                title: 'Voir le quartier sur la carte', 
                                desc: 'Avant même de prendre un taxi ou un car rapide, voyez exactement dans quel quartier se trouve la maison sur la carte du Sénégal.', 
                                icon: MapPin, 
                                bg: 'bg-indigo-principal', 
                                text: 'text-white' 
                            },
                            { 
                                title: 'Contact direct WhatsApp & Téléphone', 
                                desc: 'Parlez directement au propriétaire ou au gérant vérifié. Vous pouvez même demander une vidéo WhatsApp de la maison en 1 clic.', 
                                icon: MessageCircle, 
                                bg: 'bg-[#25D366]', 
                                text: 'text-white' 
                            },
                            { 
                                title: 'Propriétaires Vérifiés (Anti-Arnaque)', 
                                desc: 'Nous vérifions la carte d\'identité (CNI) des propriétaires pour protéger les familles et les étudiants contre les arnaques.', 
                                icon: ShieldCheck, 
                                bg: 'bg-safran-accent', 
                                text: 'text-quasi-noir' 
                            },
                        ].map((feat, i) => (
                            <div 
                                key={i}
                                className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-colors"
                            >
                                <div className={`w-14 h-14 ${feat.bg} rounded-2xl flex items-center justify-center mb-6`}>
                                    <feat.icon className={`w-7 h-7 ${feat.text}`} />
                                </div>
                                <h3 className="text-2xl font-bold mb-3">{feat.title}</h3>
                                <p className="text-white/75 leading-relaxed text-base">{feat.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* SECTION PROPRIÉTAIRES / BAILLEURS : Expliquée très simplement */}
            <section className="py-20 bg-sable-fond">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-white p-8 sm:p-12 rounded-[36px] shadow-xl border border-ardoise-gris/10">
                        <div className="max-w-3xl mx-auto text-center mb-10">
                            <span className="inline-block bg-emeraude/10 text-emeraude font-bold px-4 py-1.5 rounded-full text-xs uppercase tracking-wider mb-3">
                                Espace Propriétaire & Bailleur (Gratuit)
                            </span>
                            <h2 className="font-display text-3xl sm:text-4xl font-black text-quasi-noir mb-4">
                                Vous avez une maison, un appartement ou une chambre à louer ou à vendre ?
                            </h2>
                            <p className="text-lg text-ardoise-gris">
                                Plus besoin de cahier papier ! Gérez vos maisons et vos loyers très simplement depuis votre téléphone :
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                            <div className="p-6 rounded-2xl bg-sable-fond border border-ardoise-gris/10">
                                <div className="w-10 h-10 rounded-xl bg-indigo-principal/10 text-indigo-principal flex items-center justify-center mb-3">
                                    <Home className="w-5 h-5" />
                                </div>
                                <h3 className="font-bold text-quasi-noir text-lg mb-1">1. Publiez votre bien</h3>
                                <p className="text-sm text-ardoise-gris">Prenez des photos avec votre téléphone, mettez le prix en FCFA et recevez des appels de clients sérieux.</p>
                            </div>

                            <div className="p-6 rounded-2xl bg-sable-fond border border-ardoise-gris/10">
                                <div className="w-10 h-10 rounded-xl bg-emeraude/10 text-emeraude flex items-center justify-center mb-3">
                                    <Wallet className="w-5 h-5" />
                                </div>
                                <h3 className="font-bold text-quasi-noir text-lg mb-1">2. Suivez qui a payé le loyer</h3>
                                <p className="text-sm text-ardoise-gris">Voyez d&apos;un seul coup d&apos;œil quel locataire a payé ce mois-ci et qui est en retard.</p>
                            </div>

                            <div className="p-6 rounded-2xl bg-sable-fond border border-ardoise-gris/10">
                                <div className="w-10 h-10 rounded-xl bg-safran-accent/20 text-quasi-noir flex items-center justify-center mb-3">
                                    <FileCheck2 className="w-5 h-5" />
                                </div>
                                <h3 className="font-bold text-quasi-noir text-lg mb-1">3. Reçu (Quittance) & WhatsApp</h3>
                                <p className="text-sm text-ardoise-gris">Envoyez un rappel de loyer poli sur WhatsApp en 1 clic et donnez un reçu de paiement propre à votre locataire.</p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <Link href="/signup" className="px-8 py-4 bg-indigo-principal text-white font-bold rounded-2xl hover:bg-indigo-600 transition-all shadow-lg text-center">
                                Créer mon compte propriétaire gratuit
                            </Link>
                            <Link href="/login" className="px-8 py-4 bg-sable-fond text-quasi-noir font-bold rounded-2xl border border-ardoise-gris/20 hover:bg-quasi-noir hover:text-white transition-colors text-center">
                                J&apos;ai déjà un compte (Me connecter)
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    )
}
