import { CheckCircle2, HelpCircle, Phone, ArrowRight, Gift, Sparkles, MessageCircle, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { APP_FREE_MODE } from '@/lib/config/pricing'

const ADMIN_WHATSAPP = '221770362616'
const ADMIN_PHONE_DISPLAY = '+221 77 036 26 16'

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
      'Jusqu\'à 3 maisons, appartements ou terrains en ligne',
      'Suivi des loyers et reçus officiels (quittances)',
      'Appels et messages WhatsApp directs des clients',
      '100 % gratuit sans limite de temps',
    ],
    mostPopular: false,
  },
  {
    name: 'Propriétaire (10 Biens)',
    id: 'solo',
    href: APP_FREE_MODE
      ? '/signup'
      : `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent("Bonjour Admin TrouveTonAppart 👋 Je souhaite souscrire au forfait Propriétaire (10 biens - 15 000 FCFA/mois).")}`,
    cta: APP_FREE_MODE ? 'Inclus gratuitement aujourd\'hui' : 'Activer sur WhatsApp',
    isExternal: !APP_FREE_MODE,
    price: '15 000',
    description: 'Pour les propriétaires qui gèrent jusqu\'à 10 logements, studios ou chambres.',
    features: [
      'Jusqu\'à 10 maisons, appartements ou chambres',
      'Tableau de bord complet des loyers payés / en retard',
      'Rappels de loyer par WhatsApp en 1 clic',
      'Quittances de loyer officielles illimitées',
    ],
    mostPopular: true,
  },
  {
    name: 'Agence & Bailleur Pro',
    id: 'pro',
    href: APP_FREE_MODE
      ? '/signup'
      : `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent("Bonjour Admin TrouveTonAppart 👋 Je souhaite souscrire au forfait Agence & Bailleur Pro (50 biens - 35 000 FCFA/mois).")}`,
    cta: APP_FREE_MODE ? 'Inclus gratuitement aujourd\'hui' : 'Activer sur WhatsApp',
    isExternal: !APP_FREE_MODE,
    price: '35 000',
    description: 'Tout compris pour les grands propriétaires (immeubles) et agences immobilières.',
    features: [
      'Jusqu\'à 50 maisons ou appartements',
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
    href: `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent("Bonjour Admin TrouveTonAppart 👋 Je souhaite en savoir plus sur l'offre Grande Agence.")}`,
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
    question: 'Est-ce vraiment 100 % gratuit en ce moment ?',
    answer: 'Oui ! Pendant notre phase de lancement au Sénégal, tous les outils de TrouveTonAppart sont entièrement gratuits : annonces illimitées, gestion des locataires, suivi des loyers, rappels WhatsApp et quittances officielles avec cachet.',
  },
  {
    question: 'Vais-je devoir payer une surprise plus tard ?',
    answer: 'Non, jamais sans votre accord. Si nous activons un jour les formules payantes pour les grands comptes (plus de 3 biens), vous serez prévenu longtemps à l\'avance et vous pourrez toujours utiliser l\'offre gratuite.',
  },
  {
    question: 'Comment fonctionne la mise en 1ère page (optionnelle) ?',
    answer: `Si vous souhaitez que votre annonce apparaisse tout en haut des résultats plus rapidement, vous pouvez demander une mise en avant manuelle auprès de l'administrateur sur WhatsApp (${ADMIN_PHONE_DISPLAY}).`,
  },
  {
    question: 'Dois-je avoir une carte bancaire pour m\'inscrire ?',
    answer: 'Non ! Un simple numéro de téléphone sénégalais (+221) suffit pour créer votre compte en 30 secondes.',
  },
]

export default function PricingPage() {
  return (
    <div className="bg-sable-fond min-h-screen pt-28 pb-20 sm:pt-32 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* BANNIÈRE 100 % GRATUIT ACTUELLEMENT */}
        {APP_FREE_MODE && (
          <div className="mb-10 rounded-3xl bg-linear-to-r from-emeraude to-teal-600 p-6 sm:p-8 text-white shadow-xl shadow-emeraude/20 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider">
                <Gift className="w-4 h-4" /> Offre spéciale lancement Sénégal
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-black">
                Tous les outils sont 100 % GRATUITS actuellement !
              </h2>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                Publiez un nombre <strong>illimité de biens</strong>, suivez vos loyers, envoyez vos rappels WhatsApp et générez vos <strong>quittances officielles avec cachet</strong> sans rien payer. Aucune carte bancaire demandée.
              </p>
            </div>
            <Link
              href="/signup"
              className="w-full lg:w-auto inline-flex items-center justify-center gap-2 bg-white text-teal-800 hover:bg-emerald-50 font-black px-7 py-4 rounded-2xl shadow-md transition-all shrink-0 text-sm sm:text-base"
            >
              Créer mon compte gratuit <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        )}

        {/* EN TÊTE */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 text-indigo-principal px-4 py-1.5 text-xs font-black uppercase tracking-wider mb-3 border border-indigo-100">
            <Sparkles className="w-3.5 h-3.5 text-safran-accent" />
            {APP_FREE_MODE ? 'Tout est inclus gratuitement aujourd\'hui' : 'Tarifs simples et transparents'}
          </span>
          <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-quasi-noir sm:text-5xl">
            {APP_FREE_MODE
              ? 'Profitez de tous les outils pro gratuitement.'
              : 'Gratuit pour démarrer, un prix juste quand vous grandissez.'}
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-7 text-ardoise-gris">
            {APP_FREE_MODE
              ? 'Voici les formules prévues pour la suite — actuellement elles sont toutes ouvertes gratuitement à chaque propriétaire et agence au Sénégal.'
              : 'Commencez gratuitement, puis choisissez le forfait mensuel adapté et payez simplement par Wave ou Orange Money.'}
          </p>
        </div>

        {/* GRILLE TARIFAIRE */}
        <div className="mx-auto mt-12 grid max-w-md grid-cols-1 gap-6 sm:mt-16 lg:mx-0 lg:max-w-none lg:grid-cols-4">
          {TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ${
                tier.mostPopular
                  ? 'bg-linear-to-b from-quasi-noir to-[#17207A] text-white ring-2 ring-safran-accent shadow-2xl lg:-translate-y-2'
                  : 'bg-white text-quasi-noir border border-slate-200/80 shadow-sm hover:shadow-lg'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className={`font-display text-lg font-black leading-7 ${tier.mostPopular ? 'text-white' : 'text-quasi-noir'}`}>
                    {tier.name}
                  </h3>
                  {tier.mostPopular && (
                    <span className="rounded-full bg-safran-accent px-2.5 py-1 text-[10px] font-black text-quasi-noir uppercase">
                      Populaire
                    </span>
                  )}
                </div>
                <p className={`mt-2.5 text-sm leading-6 ${tier.mostPopular ? 'text-indigo-100' : 'text-ardoise-gris'}`}>
                  {tier.description}
                </p>

                <div className="mt-6">
                  {APP_FREE_MODE && tier.price !== '0' ? (
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-4xl font-black text-emeraude">0 FCFA</span>
                        <span className={`text-xs font-bold line-through ${tier.mostPopular ? 'text-slate-300' : 'text-ardoise-gris'}`}>
                          {tier.price} FCFA/mois
                        </span>
                      </div>
                      <p className={`text-[11px] font-bold mt-1 ${tier.mostPopular ? 'text-safran-accent' : 'text-emeraude'}`}>
                        ✓ Gratuit actuellement
                      </p>
                    </div>
                  ) : (
                    <p className="flex items-baseline gap-x-1">
                      <span className="font-display text-4xl font-black tracking-tight">{tier.price}</span>
                      <span className={`text-sm font-semibold leading-6 ${tier.mostPopular ? 'text-slate-300' : 'text-ardoise-gris'}`}>
                        FCFA/mois
                      </span>
                    </p>
                  )}
                </div>

                <ul className={`mt-6 space-y-3 text-sm leading-6 ${tier.mostPopular ? 'text-slate-200' : 'text-ardoise-gris'}`}>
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
                    className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-center text-sm font-black transition-all ${
                      tier.mostPopular
                        ? 'bg-[#25D366] text-white hover:bg-[#20bd5a] shadow-md'
                        : 'bg-indigo-50 text-indigo-principal hover:bg-indigo-100 border border-indigo-200'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    {tier.cta}
                  </a>
                ) : (
                  <Link
                    href={tier.href}
                    className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-center text-sm font-black transition-all shadow-sm ${
                      tier.mostPopular
                        ? 'bg-safran-accent hover:bg-amber-400 text-quasi-noir'
                        : 'bg-indigo-principal text-white hover:bg-indigo-800'
                    }`}
                  >
                    {tier.cta} <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* SECTION FAQ */}
        <div className="mx-auto mt-20 max-w-4xl bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xs">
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
        </div>

        {/* CTA FINAL */}
        <div className="mx-auto mt-16 max-w-4xl bg-linear-to-br from-indigo-principal to-[#17207A] rounded-3xl p-8 sm:p-12 text-center shadow-xl relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-safran-accent/20 rounded-full blur-3xl pointer-events-none" />
          <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white relative z-10">
            Lancez-vous en 30 secondes avec votre numéro +221 !
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-7 text-indigo-100 relative z-10">
            Créez votre compte propriétaire gratuitement et commencez à publier vos logements et envoyer vos reçus officiels sur WhatsApp.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <Link
              href="/signup"
              className="w-full sm:w-auto rounded-2xl bg-safran-accent hover:bg-amber-400 px-8 py-4 text-sm font-black text-quasi-noir shadow-md transition-all flex items-center justify-center gap-2"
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
        </div>
      </div>
    </div>
  )
}
