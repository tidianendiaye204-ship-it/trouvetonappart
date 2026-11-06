import { CheckCircle2, HelpCircle, Phone, ArrowRight, MessageCircle } from 'lucide-react'
import Link from 'next/link'

const ADMIN_WHATSAPP = '221770362616'
const ADMIN_PHONE_DISPLAY = '+221 77 036 26 16'

const TIERS = [
  {
    name: 'Gratuit (3 Biens)',
    id: 'gratuit',
    href: '/signup',
    cta: 'Commencer gratuitement',
    isExternal: false,
    price: '0',
    description: 'Idéal pour un propriétaire qui a jusqu\'à 3 maisons, appartements ou chambres à louer.',
    features: [
      'Jusqu\'à 3 maisons, appartements ou terrains en ligne',
      'Suivi des loyers et reçus (quittances) pour vos 3 biens',
      'Recevoir les appels et messages WhatsApp des clients',
      '100% gratuit sans limite de temps',
    ],
    mostPopular: false,
  },
  {
    name: 'Propriétaire (10 Biens)',
    id: 'solo',
    href: `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent("Bonjour Admin TrouveTonAppart 👋 Je souhaite souscrire au forfait Propriétaire (10 biens - 15 000 FCFA/mois) par Wave ou Orange Money.")}`,
    cta: 'Activer sur WhatsApp',
    isExternal: true,
    price: '15 000',
    description: 'Pour les propriétaires qui ont plus de 3 biens (jusqu\'à 10 logements ou chambres).',
    features: [
      'Jusqu\'à 10 maisons, appartements ou chambres',
      'Suivi complet des loyers payés et en retard',
      'Rappels de loyer par WhatsApp en 1 clic',
      'Reçus de loyer (quittances) officiels illimités',
    ],
    mostPopular: true,
  },
  {
    name: 'Agence & Bailleur Pro',
    id: 'pro',
    href: `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent("Bonjour Admin TrouveTonAppart 👋 Je souhaite souscrire au forfait Agence & Bailleur Pro (50 biens - 35 000 FCFA/mois) par Wave ou Orange Money.")}`,
    cta: 'Activer sur WhatsApp',
    isExternal: true,
    price: '35 000',
    description: 'Tout compris pour les grands propriétaires (immeubles) et agences immobilières.',
    features: [
      'Jusqu\'à 50 maisons ou appartements',
      '1 maison affichée en 1ère page chaque mois',
      'Rappels automatiques de loyer (WhatsApp & Email)',
      'Suivi des loyers par Wave & Orange Money',
      'Assistance prioritaire 7j/7',
    ],
    mostPopular: false,
  },
  {
    name: 'Grande Agence (Illimité)',
    id: 'business',
    href: `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent("Bonjour Admin TrouveTonAppart 👋 Je souhaite souscrire au forfait Grande Agence (Illimité - 90 000 FCFA/mois).")}`,
    cta: 'Contacter sur WhatsApp',
    isExternal: true,
    price: '90 000',
    description: 'Pour les grandes agences immobilières et promoteurs au Sénégal.',
    features: [
      'Nombre de maisons et terrains illimité',
      'Espace personnalisé au nom de votre agence',
      'Plusieurs comptes pour vos agents',
      'Conseiller dédié à Dakar',
    ],
    mostPopular: false,
  },
]

const FAQS = [
  {
    question: "Est-ce vraiment gratuit jusqu'à 3 biens ?",
    answer: "Oui ! Si vous avez 1, 2 ou 3 maisons, chambres ou appartements, vous utilisez toute l'application gratuitement (publication d'annonces, suivi des loyers et reçus de loyer)."
  },
  {
    question: "Que se passe-t-il si j'ai un 4ème bien à ajouter ?",
    answer: "Vos 3 premiers biens restent toujours en ligne. Pour ajouter un 4ème bien (et jusqu'à 10 biens), il vous suffit d'activer le forfait Propriétaire à 15 000 FCFA / mois."
  },
  {
    question: "Comment payer mon abonnement mensuel ?",
    answer: `C'est très simple : vous envoyez le montant par Wave ou Orange Money au ${ADMIN_PHONE_DISPLAY} et vous cliquez sur le bouton WhatsApp. L'administrateur active votre forfait immédiatement.`
  },
  {
    question: "Puis-je arrêter ou changer de forfait quand je veux ?",
    answer: "Oui, c'est sans engagement. Vous pouvez passer au forfait supérieur ou revenir au forfait gratuit (3 biens) à tout moment."
  }
]

export default function PricingPage() {
  return (
    <div className="bg-sable-fond min-h-screen py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        
        {/* EN TÊTE */}
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emeraude/15 text-emeraude px-4 py-1.5 text-xs font-black uppercase tracking-wider mb-3">
            🎁 Gratuit jusqu&apos;à 3 biens !
          </span>
          <p className="mt-2 text-3xl font-black tracking-tight text-quasi-noir sm:text-5xl">
            Gratuit pour démarrer, un prix juste quand vous grandissez.
          </p>
        </div>
        <p className="mx-auto mt-5 max-w-2xl text-center text-base sm:text-lg leading-8 text-ardoise-gris">
          Vous avez 1, 2 ou 3 biens ? Utilisez TrouveTonAppart <strong>100% gratuitement</strong>. Vous avez plus de 3 biens ? Choisissez le forfait mensuel adapté et payez simplement par <strong>Wave ou Orange Money</strong>.
        </p>

        {/* GRILLE TARIFAIRE */}
        <div className="isolate mx-auto mt-14 grid max-w-md grid-cols-1 gap-y-8 sm:mt-16 lg:mx-0 lg:max-w-none lg:grid-cols-4 lg:gap-x-5">
          {TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-3xl p-7 xl:p-8 flex flex-col justify-between transition-all duration-300 ${
                tier.mostPopular
                  ? 'bg-quasi-noir text-white ring-2 ring-indigo-principal shadow-2xl lg:scale-105 z-10'
                  : 'bg-white text-quasi-noir ring-1 ring-ardoise-gris/15 shadow-lg'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-x-3">
                  <h3 className={`text-lg font-black leading-7 ${tier.mostPopular ? 'text-white' : 'text-quasi-noir'}`}>
                    {tier.name}
                  </h3>
                  {tier.mostPopular && (
                    <p className="rounded-full bg-indigo-principal px-2.5 py-1 text-[11px] font-black text-white">
                      Populaire
                    </p>
                  )}
                </div>
                <p className={`mt-3 text-sm leading-6 ${tier.mostPopular ? 'text-gray-300' : 'text-ardoise-gris'}`}>
                  {tier.description}
                </p>
                <p className="mt-6 flex items-baseline gap-x-1">
                  <span className="text-4xl font-black tracking-tight">{tier.price}</span>
                  <span className={`text-sm font-semibold leading-6 ${tier.mostPopular ? 'text-gray-400' : 'text-ardoise-gris'}`}>
                    FCFA/mois
                  </span>
                </p>

                <ul className={`mt-6 space-y-3 text-sm leading-6 ${tier.mostPopular ? 'text-gray-300' : 'text-ardoise-gris'}`}>
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex gap-x-3">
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
                    className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-center text-sm font-black transition-all ${
                      tier.mostPopular
                        ? 'bg-[#25D366] text-white hover:bg-[#20bd5a] shadow-md'
                        : 'bg-indigo-50 text-indigo-principal hover:bg-indigo-100 ring-1 ring-inset ring-indigo-200'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    {tier.cta}
                  </a>
                ) : (
                  <Link
                    href={tier.href}
                    className="flex items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-center text-sm font-black bg-indigo-principal text-white hover:bg-indigo-600 transition-all shadow-sm"
                  >
                    {tier.cta} <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* SECTION FAQ */}
        <div className="mx-auto mt-24 max-w-4xl divide-y divide-ardoise-gris/10">
          <h2 className="text-2xl font-black leading-10 tracking-tight text-quasi-noir flex items-center gap-3">
            <HelpCircle className="w-8 h-8 text-indigo-principal" /> Questions fréquentes
          </h2>
          <dl className="mt-8 space-y-8 divide-y divide-ardoise-gris/10">
            {FAQS.map((faq) => (
              <div key={faq.question} className="pt-8 lg:grid lg:grid-cols-12 lg:gap-8">
                <dt className="text-base font-bold leading-7 text-quasi-noir lg:col-span-5">{faq.question}</dt>
                <dd className="mt-4 lg:col-span-7 lg:mt-0">
                  <p className="text-base leading-7 text-ardoise-gris">{faq.answer}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* CTA FINAL */}
        <div className="mx-auto mt-24 max-w-4xl bg-indigo-900 rounded-3xl p-8 sm:p-14 text-center shadow-xl border border-indigo-700 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-linear-to-br from-indigo-500/20 to-transparent"></div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white relative z-10">
            Commencez dès aujourd&apos;hui avec vos 3 biens gratuits !
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base sm:text-lg leading-8 text-indigo-100 relative z-10">
            Inscrivez-vous en 30 secondes avec votre numéro de téléphone (+221) et publiez vos 3 premiers logements sans rien payer.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <Link
              href="/signup"
              className="w-full sm:w-auto rounded-xl bg-white px-8 py-4 text-sm font-black text-indigo-900 shadow-sm hover:bg-indigo-50 transition-all flex items-center justify-center gap-2"
            >
              Créer mon compte gratuit <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={`tel:+${ADMIN_WHATSAPP}`}
              className="text-sm font-bold leading-6 text-white flex items-center gap-2 hover:text-indigo-200 px-4 py-2"
            >
              <Phone className="w-4 h-4" /> Besoin d&apos;aide ? {ADMIN_PHONE_DISPLAY}
            </a>
          </div>
        </div>

      </div>
    </div>
  )
}
