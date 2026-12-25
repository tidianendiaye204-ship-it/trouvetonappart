import {
  CheckCircle2,
  HelpCircle,
  Phone,
  ArrowRight,
  Gift,
  Sparkles,
  MessageCircle,
  ShieldCheck,
  Home,
  FileCheck2,
  Wallet,
  BellRing,
  Users,
  MapPin,
} from 'lucide-react'
import Link from 'next/link'
import { APP_FREE_MODE } from '@/lib/config/pricing'
import {
  FadeIn,
  StaggerGroup,
  StaggerItem,
  InteractiveCard,
} from '@/components/ui/MotionPrimitives'

const ADMIN_WHATSAPP = '221770362616'
const ADMIN_PHONE_DISPLAY = '+221 77 036 26 16'

const FREE_FEATURES_BENTO = [
  {
    title: 'Annonces 100 % Illimitées',
    desc: 'Publiez 1, 5, 20 ou 100 maisons, appartements, studios, chambres ou terrains partout au Sénégal sans aucune limite.',
    icon: Home,
    color: 'bg-indigo-50 text-indigo-principal',
  },
  {
    title: 'Quittances Officielles avec Cachet',
    desc: 'Générez en 1 clic un reçu de loyer officiel aux couleurs du Sénégal avec tampon « QUITTANCE ACQUITTÉE » à envoyer sur WhatsApp.',
    icon: FileCheck2,
    color: 'bg-emeraude/15 text-emeraude',
  },
  {
    title: 'Suivi des Loyers & Retards',
    desc: 'Remplacez définitivement le cahier papier : voyez chaque mois qui a payé, combien il reste à encaisser et qui est en retard.',
    icon: Wallet,
    color: 'bg-safran-accent/20 text-amber-800',
  },
  {
    title: 'Rappels WhatsApp en 1 clic',
    desc: 'Envoyez des rappels polis et professionnels sur le WhatsApp de vos locataires sans avoir à rédiger chaque message.',
    icon: BellRing,
    color: 'bg-[#25D366]/15 text-[#15803d]',
  },
  {
    title: 'Carte GPS & Appels Directs',
    desc: 'Vos biens apparaissent sur la carte interactive du Sénégal. Les clients vous appellent ou vous écrivent directement sur WhatsApp.',
    icon: MapPin,
    color: 'bg-purple-50 text-purple-600',
  },
  {
    title: 'Espace Agence & Équipe',
    desc: 'Invitez vos collaborateurs ou agents immobiliers pour gérer ensemble votre portefeuille de logements et de clients intéressés.',
    icon: Users,
    color: 'bg-sky-50 text-sky-600',
  },
]

const TIERS = [
  {
    name: 'Gratuit (Découverte)',
    id: 'gratuit',
    href: '/signup',
    cta: 'Commencer gratuitement',
    isExternal: false,
    price: '0',
    description: 'Idéal pour publier vos maisons, chambres ou appartements et recevoir des appels directs.',
    features: [
      "Jusqu'à 3 maisons, appartements ou terrains en ligne",
      'Suivi des loyers et reçus officiels (quittances)',
      'Appels et messages WhatsApp directs des clients',
      '100 % gratuit sans limite de temps',
    ],
    mostPopular: false,
  },
  {
    name: 'Propriétaire (10 Biens)',
    id: 'solo',
    href: `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent("Bonjour Admin TrouveTonAppart, je souhaite souscrire au forfait Propriétaire (10 biens - 15 000 FCFA/mois).")}`,
    cta: 'Activer sur WhatsApp',
    isExternal: true,
    price: '15 000',
    description: "Pour les propriétaires qui gèrent jusqu'à 10 logements, studios ou chambres.",
    features: [
      "Jusqu'à 10 maisons, appartements ou chambres",
      'Tableau de bord complet des loyers payés / en retard',
      'Rappels de loyer par WhatsApp en 1 clic',
      'Quittances de loyer officielles illimitées',
    ],
    mostPopular: true,
  },
  {
    name: 'Agence & Bailleur Pro',
    id: 'pro',
    href: `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent("Bonjour Admin TrouveTonAppart, je souhaite souscrire au forfait Agence & Bailleur Pro (50 biens - 35 000 FCFA/mois).")}`,
    cta: 'Activer sur WhatsApp',
    isExternal: true,
    price: '35 000',
    description: 'Tout compris pour les grands propriétaires (immeubles) et agences immobilières.',
    features: [
      "Jusqu'à 50 maisons ou appartements",
      '1 annonce mise en 1ère page chaque mois',
      'Rappels automatiques (WhatsApp & Email)',
      'Gestion des clients intéressés (CRM)',
      'Assistance prioritaire 7j/7',
    ],
    mostPopular: false,
  },
  {
    name: 'Grande Agence (Illimité)',
    id: 'business',
    href: `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent("Bonjour Admin TrouveTonAppart, je souhaite en savoir plus sur l'offre Grande Agence.")}`,
    cta: 'Nous contacter sur WhatsApp',
    isExternal: true,
    price: '90 000',
    description: 'Pour les grandes agences immobilières et promoteurs au Sénégal.',
    features: [
      'Nombre de maisons et terrains illimité',
      'Espace personnalisé au nom de votre agence',
      'Plusieurs comptes pour vos agents',
      'Accompagnement dédié à Dakar',
    ],
    mostPopular: false,
  },
]

const FAQS = [
  {
    question: 'Pourquoi toute la plateforme est-elle 100 % gratuite ?',
    answer:
      "Notre mission est de moderniser l'immobilier partout au Sénégal. Pour permettre à chaque propriétaire, bailleur et agence de découvrir la gestion sans papier, l'accès complet est offert gratuitement !",
  },
  {
    question: 'Y a-t-il des frais cachés ou une commission sur mes loyers ?',
    answer:
      'Aucun frais caché et 0 % de commission sur vos loyers ! Vos locataires vous paient directement comme d’habitude (espèces, Wave, Orange Money, virement).',
  },
  {
    question: 'Dois-je avoir un email ou une carte bancaire ?',
    answer:
      'Non ! Un simple numéro de téléphone sénégalais (+221) suffit pour créer votre compte en 30 secondes et publier votre première maison.',
  },
  {
    question: 'Comment mettre une annonce tout en haut en 1ère page ?',
    answer: `Vous pouvez contacter directement notre équipe sur WhatsApp au ${ADMIN_PHONE_DISPLAY} pour mettre en vedette une annonce urgente en tête de liste.`,
  },
]

export default function PricingPage() {
  return (
    <div className="bg-sable-fond min-h-screen pt-28 pb-24 sm:pt-34 sm:pb-28 relative overflow-hidden bg-architectural-grid">
      <div className="absolute -top-24 right-0 w-120 h-120 bg-indigo-principal/10 rounded-full blur-[120px] pointer-events-none animate-aurora" />
      <div className="absolute top-1/3 -left-20 w-100 h-100 bg-emeraude/10 rounded-full blur-[110px] pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        {APP_FREE_MODE ? (
          <>
            {/* HERO OFFRE 100 % GRATUITE SÉNÉGAL */}
            <FadeIn className="mx-auto max-w-3xl text-center mb-12">
              <span className="inline-flex items-center gap-2 rounded-full bg-emeraude/15 text-emerald-800 px-4 py-1.5 text-xs font-black uppercase tracking-wider mb-4 border border-emeraude/30 shadow-2xs">
                <Gift className="w-4 h-4 text-emeraude" /> Offre Spéciale Sénégal • Accès Intégral Offert
              </span>
              <h1 className="font-display text-4xl sm:text-6xl font-black tracking-tight text-quasi-noir leading-[1.08]">
                Tous nos outils Pro sont{' '}
                <span className="text-indigo-principal underline decoration-safran-accent decoration-4 underline-offset-8">
                  100 % Gratuits.
                </span>
              </h1>
              <p className="mt-5 text-base sm:text-lg leading-relaxed text-ardoise-gris max-w-2xl mx-auto">
                Que vous ayez <strong>une seule chambre</strong> à louer ou <strong>une agence immobilière complète</strong>, profitez gratuitement de toute la puissance de TrouveTonAppart.
              </p>
            </FadeIn>

            {/* CARTE SIGNATURE CENTRALE : PASS INTÉGRAL 0 FCFA */}
            <FadeIn delay={0.1} className="max-w-4xl mx-auto mb-16">
              <div className="relative rounded-[36px] bg-linear-to-br from-quasi-noir via-[#151F75] to-indigo-principal text-white p-8 sm:p-12 shadow-2xl border border-white/15 overflow-hidden">
                <div className="absolute -top-24 -right-24 w-80 h-80 bg-safran-accent/25 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="inline-flex items-center gap-2 bg-white/12 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-black text-safran-accent uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" /> Pass Propriétaire &amp; Agence Illimité
                    </div>
                    <h2 className="font-display text-2xl sm:text-4xl font-black leading-tight">
                      Zéro abonnement. Zéro commission. Tout est débloqué.
                    </h2>
                    <ul className="space-y-2.5 text-sm sm:text-base text-indigo-100 pt-1">
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emeraude shrink-0" />
                        <span>Nombre de maisons, appartements et terrains <strong>illimité</strong></span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emeraude shrink-0" />
                        <span><strong>Quittances officielles</strong> avec cachet numérique sur WhatsApp</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emeraude shrink-0" />
                        <span>Suivi automatique des loyers payés, en attente et en retard</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emeraude shrink-0" />
                        <span>Inscription en 30 secondes avec votre numéro <strong>+221</strong></span>
                      </li>
                    </ul>
                  </div>

                  <div className="lg:col-span-5 bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 sm:p-7 text-center space-y-5">
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-indigo-200">
                        Tarif actuel pour tout le Sénégal
                      </p>
                      <div className="mt-2 flex items-baseline justify-center gap-1.5">
                        <span className="font-display text-5xl sm:text-6xl font-black text-white">0</span>
                        <span className="font-display text-xl font-black text-safran-accent">FCFA</span>
                      </div>
                      <p className="text-xs text-emerald-300 font-bold mt-1.5">
                        ✓ Aucune carte bancaire requise
                      </p>
                    </div>

                    <Link
                      href="/signup"
                      className="btn-shimmer w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-safran-accent hover:bg-amber-400 text-quasi-noir font-black px-6 py-4 text-sm sm:text-base shadow-xl transition-all"
                    >
                      Créer mon compte gratuit <ArrowRight className="w-5 h-5" />
                    </Link>
                  </div>
                </div>
              </div>
            </FadeIn>

            {/* GRILLE BENTO DES 6 OUTILS PRO INCLUS */}
            <div className="mb-20">
              <FadeIn className="text-center mb-10">
                <h2 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
                  Tout ce qui est inclus gratuitement dans votre espace
                </h2>
                <p className="text-ardoise-gris text-sm sm:text-base mt-1">
                  Des outils professionnels habituellement payants, offerts à tous les bailleurs du Sénégal.
                </p>
              </FadeIn>

              <StaggerGroup stagger={0.08} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {FREE_FEATURES_BENTO.map((feat) => {
                  const Icon = feat.icon
                  return (
                    <StaggerItem key={feat.title}>
                      <InteractiveCard className="h-full">
                        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs hover:shadow-xl transition-shadow h-full">
                          <div className={`w-12 h-12 rounded-2xl ${feat.color} flex items-center justify-center mb-5`}>
                            <Icon className="w-6 h-6" />
                          </div>
                          <h3 className="font-display text-lg font-black text-quasi-noir mb-2">
                            {feat.title}
                          </h3>
                          <p className="text-sm text-ardoise-gris leading-relaxed">{feat.desc}</p>
                        </div>
                      </InteractiveCard>
                    </StaggerItem>
                  )
                })}
              </StaggerGroup>
            </div>
          </>
        ) : (
          /* GRILLE TARIFAIRE CLASSIQUE (Prête pour l'année 2 quand APP_FREE_MODE = false) */
          <>
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 text-indigo-principal px-4 py-1.5 text-xs font-black uppercase tracking-wider mb-3 border border-indigo-100">
                <Sparkles className="w-3.5 h-3.5 text-safran-accent" />
                Tarifs simples et transparents
              </span>
              <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-quasi-noir sm:text-5xl">
                Gratuit pour démarrer, un prix juste quand vous grandissez.
              </h1>
            </div>

            <div className="mx-auto mt-12 grid max-w-md grid-cols-1 gap-6 sm:mt-16 lg:mx-0 lg:max-w-none lg:grid-cols-4 mb-20">
              {TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ${tier.mostPopular
                    ? 'bg-linear-to-b from-quasi-noir to-[#17207A] text-white ring-2 ring-safran-accent shadow-2xl lg:-translate-y-2'
                    : 'bg-white text-quasi-noir border border-slate-200/80 shadow-sm hover:shadow-lg'
                    }`}
                >
                  <div>
                    <h3 className={`font-display text-lg font-black ${tier.mostPopular ? 'text-white' : 'text-quasi-noir'}`}>
                      {tier.name}
                    </h3>
                    <p className={`mt-2.5 text-sm leading-6 ${tier.mostPopular ? 'text-indigo-100' : 'text-ardoise-gris'}`}>
                      {tier.description}
                    </p>
                    <p className="mt-6 flex items-baseline gap-x-1">
                      <span className="font-display text-4xl font-black tracking-tight">{tier.price}</span>
                      <span className={`text-sm font-semibold ${tier.mostPopular ? 'text-slate-300' : 'text-ardoise-gris'}`}>
                        FCFA/mois
                      </span>
                    </p>
                    <ul className={`mt-6 space-y-3 text-sm ${tier.mostPopular ? 'text-slate-200' : 'text-ardoise-gris'}`}>
                      {tier.features.map((feature) => (
                        <li key={feature} className="flex gap-x-2.5">
                          <CheckCircle2 className={`h-5 w-5 flex-none mt-0.5 ${tier.mostPopular ? 'text-emeraude' : 'text-indigo-principal'}`} />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8">
                    {tier.isExternal ? (
                      <a
                        href={tier.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-center text-sm font-black bg-[#25D366] text-white hover:bg-[#20bd5a] shadow-md transition-all"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        {tier.cta}
                      </a>
                    ) : (
                      <Link
                        href={tier.href}
                        className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-center text-sm font-black bg-indigo-principal text-white hover:bg-indigo-800 transition-all"
                      >
                        {tier.cta} <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* SECTION FAQ */}
        <FadeIn className="mx-auto max-w-4xl bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xs">
          <h2 className="font-display text-2xl font-black text-quasi-noir flex items-center gap-3 mb-6">
            <HelpCircle className="w-7 h-7 text-indigo-principal" /> Questions fréquentes
          </h2>
          <dl className="space-y-6 divide-y divide-slate-100">
            {FAQS.map((faq, idx) => (
              <div key={faq.question} className={idx > 0 ? 'pt-6' : ''}>
                <dt className="text-base font-black text-quasi-noir mb-1.5 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emeraude shrink-0" />
                  {faq.question}
                </dt>
                <dd className="text-sm sm:text-base leading-7 text-ardoise-gris pl-6">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </FadeIn>

        {/* CTA FINAL */}
        <FadeIn delay={0.1} className="mx-auto mt-16 max-w-4xl bg-linear-to-br from-indigo-principal to-[#17207A] rounded-3xl p-8 sm:p-12 text-center shadow-xl relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-safran-accent/20 rounded-full blur-3xl pointer-events-none" />
          <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white relative z-10">
            Prêt à publier votre premier bien gratuitement ?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-7 text-indigo-100 relative z-10">
            Inscrivez-vous en 30 secondes avec votre numéro +221 et profitez de tous les outils sans rien payer.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <Link
              href="/signup"
              className="btn-shimmer w-full sm:w-auto rounded-2xl bg-safran-accent hover:bg-amber-400 px-8 py-4 text-sm font-black text-quasi-noir shadow-md transition-all flex items-center justify-center gap-2"
            >
              Créer mon compte gratuit <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={`tel:+${ADMIN_WHATSAPP}`}
              className="text-sm font-bold text-white flex items-center gap-2 hover:text-safran-accent px-4 py-2 transition-colors"
            >
              <Phone className="w-4 h-4" /> Besoin d&apos;aide ? {ADMIN_PHONE_DISPLAY}
            </a>
          </div>
        </FadeIn>
      </div>
    </div>
  )
}
