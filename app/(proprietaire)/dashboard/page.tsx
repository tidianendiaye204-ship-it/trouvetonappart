import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import {
  Building,
  Users,
  Wallet,
  AlertCircle,
  FileText,
  ArrowRight,
  BellRing,
  MessageCircle,
  Phone,
  PlusCircle,
  CheckCircle2,
  HelpCircle,
  Gift,
  TrendingUp,
  Sparkles,
  CalendarDays,
} from 'lucide-react'
import Link from 'next/link'
import { generateWhatsAppLink } from '@/lib/whatsapp'
import { APP_FREE_MODE } from '@/lib/config/pricing'
import {
  FadeIn,
  StaggerGroup,
  StaggerItem,
  InteractiveCard,
  AnimatedNumber,
} from '@/components/ui/MotionPrimitives'

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }] = await Promise.all([
    supabase.from('profiles').select('nom').eq('id', user.id).single(),
    supabase.rpc('generer_paiements_automatiques', { p_proprietaire_id: user.id }),
  ])

  const moisActuel = new Date().getMonth() + 1
  const anneeActuelle = new Date().getFullYear()
  const moisNoms = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
  ]
  const nomMoisActuel = moisNoms[moisActuel - 1]

  const [
    { count: countBiens },
    { count: countBaux },
    { data: leads },
    { data: paiements },
    { data: derniersPaiements },
  ] = await Promise.all([
    supabase.from('biens').select('*', { count: 'exact', head: true }).eq('proprietaire_id', user.id),
    supabase
      .from('baux')
      .select('*, biens!inner(proprietaire_id)', { count: 'exact', head: true })
      .eq('biens.proprietaire_id', user.id)
      .eq('statut', 'actif'),
    supabase
      .from('contacts_demandes')
      .select('id, statut, prochaine_relance, nom_demandeur, telephone_demandeur, created_at, biens!inner(titre, proprietaire_id)')
      .eq('biens.proprietaire_id', user.id)
      .not('statut', 'in', '("converti","perdu")')
      .order('created_at', { ascending: false }),
    supabase
      .from('paiements')
      .select('id, montant, statut, mois, annee, baux!inner(biens!inner(proprietaire_id))')
      .eq('baux.biens.proprietaire_id', user.id),
    supabase
      .from('paiements')
      .select('id, bail_id, montant, statut, mois, annee, date_paiement, baux!inner(locataires(prenom, nom), biens!inner(titre, proprietaire_id))')
      .eq('baux.biens.proprietaire_id', user.id)
      .order('annee', { ascending: false })
      .order('mois', { ascending: false })
      .limit(4),
  ])

  const activeLeads = leads?.length || 0
  const now = new Date()
  const urgentLead =
    leads?.find((l) => l.prochaine_relance && new Date(l.prochaine_relance) <= now) || leads?.[0]

  let encaisseMois = 0
  let attenteMois = 0
  let nbRetards = 0
  let montantRetard = 0

  if (paiements) {
    paiements.forEach((p) => {
      const m = Number(p.montant) || 0
      if (p.mois === moisActuel && p.annee === anneeActuelle) {
        if (p.statut === 'paye') encaisseMois += m
        if (p.statut === 'en_attente' || p.statut === 'en_retard') attenteMois += m
      }
      const isPastMonth = p.annee < anneeActuelle || (p.annee === anneeActuelle && p.mois < moisActuel)
      if (p.statut === 'en_retard' || (p.statut === 'en_attente' && isPastMonth)) {
        nbRetards += 1
        montantRetard += m
      }
    })
  }

  const totalAttenduMois = encaisseMois + attenteMois
  const tauxEncaissement =
    totalAttenduMois > 0 ? Math.min(100, Math.round((encaisseMois / totalAttenduMois) * 100)) : 0

  const formatCFA = (n: number) => new Intl.NumberFormat('fr-SN').format(n)
  const dateDuJour = now.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-6xl mx-auto">
      {/* EN-TÊTE HÉRO MODERNE & ANIMÉ */}
      <FadeIn y={18}>
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-principal via-[#192380] to-quasi-noir text-white p-6 sm:p-8 shadow-xl shadow-indigo-principal/15">
          <div className="absolute -top-24 -right-20 w-72 h-72 bg-safran-accent/20 rounded-full blur-3xl pointer-events-none animate-aurora" />
          <div className="absolute -bottom-24 -left-16 w-60 h-60 bg-emeraude/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white text-[11px] font-bold px-3 py-1 rounded-full">
                  <CalendarDays className="w-3.5 h-3.5 text-safran-accent" />
                  <span className="capitalize">{dateDuJour}</span>
                </span>
                {APP_FREE_MODE && (
                  <span className="inline-flex items-center gap-1 bg-emeraude/25 text-emerald-200 border border-emeraude/30 text-[11px] font-black px-3 py-1 rounded-full">
                    <Gift className="w-3.5 h-3.5" /> 100 % Gratuit • Illimité
                  </span>
                )}
              </div>

              <h1 className="font-display text-2xl sm:text-4xl font-black tracking-tight">
                Bonjour{profile?.nom ? `, ${profile.nom}` : ''}
              </h1>
              <p className="text-indigo-100/90 text-sm sm:text-base max-w-xl leading-relaxed">
                Pilotez vos annonces, vos clients intéressés, vos loyers et vos reçus WhatsApp au même endroit.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/mes-annonces/nouveau"
                className="btn-shimmer inline-flex items-center justify-center gap-2 bg-safran-accent hover:bg-amber-400 text-quasi-noir font-black px-6 py-3.5 rounded-2xl shadow-lg transition-all active:scale-95 text-sm"
              >
                <PlusCircle className="w-5 h-5" />
                Publier une maison
              </Link>
              <Link
                href="/finances"
                className="inline-flex items-center justify-center gap-2 bg-white/12 hover:bg-white/20 text-white border border-white/20 font-bold px-5 py-3.5 rounded-2xl transition-all text-sm"
              >
                <Wallet className="w-4 h-4 text-emeraude" />
                Gérer mes loyers
              </Link>
            </div>
          </div>

          {totalAttenduMois > 0 && (
            <div className="relative z-10 mt-6 pt-5 border-t border-white/15">
              <div className="flex flex-wrap items-end justify-between gap-2 mb-2">
                <p className="text-xs font-bold text-indigo-100 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emeraude" />
                  Avancement des loyers de {nomMoisActuel} {anneeActuelle}
                </p>
                <p className="text-xs sm:text-sm font-black text-white">
                  {formatCFA(encaisseMois)} / {formatCFA(totalAttenduMois)} FCFA{' '}
                  <span className="text-safran-accent ml-1">({tauxEncaissement} %)</span>
                </p>
              </div>
              <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-linear-to-r from-emeraude to-teal-300 rounded-full transition-all duration-1000"
                  style={{ width: `${tauxEncaissement}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </FadeIn>

      {/* SECTION 1 : LES 4 INDICATEURS CLÉS AVEC COMPTEURS ANIMÉS */}
      <StaggerGroup stagger={0.08} className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StaggerItem>
          <InteractiveCard lift={-5} className="h-full">
            <Link
              href="/finances"
              className="group block h-full bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs hover:shadow-lg hover:border-emeraude/60 transition-all"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-emeraude/12 text-emeraude flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Wallet className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emeraude transition-colors" />
              </div>
              <p className="text-[11px] font-bold text-ardoise-gris uppercase tracking-wide">
                Loyers reçus ({nomMoisActuel})
              </p>
              <p className="font-display text-xl sm:text-2xl font-black text-quasi-noir mt-1">
                <AnimatedNumber value={encaisseMois} />{' '}
                <span className="text-xs font-bold text-ardoise-gris">FCFA</span>
              </p>
              <p className="text-[11px] text-ardoise-gris mt-1.5 font-semibold">
                {attenteMois > 0 ? `Reste : ${formatCFA(attenteMois)} F` : 'Aucun loyer en attente'}
              </p>
            </Link>
          </InteractiveCard>
        </StaggerItem>

        <StaggerItem>
          <InteractiveCard lift={-5} className="h-full">
            <Link
              href="/finances"
              className={`group block h-full rounded-3xl p-4 sm:p-5 border shadow-xs hover:shadow-lg transition-all ${
                nbRetards > 0
                  ? 'bg-red-50/90 border-red-200 hover:border-red-400'
                  : 'bg-white border-slate-200/80 hover:border-emeraude/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform ${
                    nbRetards > 0 ? 'bg-red-100 text-red-600' : 'bg-emeraude/12 text-emeraude'
                  }`}
                >
                  {nbRetards > 0 ? <AlertCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                </div>
                {nbRetards > 0 && <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />}
              </div>
              <p className="text-[11px] font-bold text-ardoise-gris uppercase tracking-wide">
                Loyers en retard
              </p>
              <p
                className={`font-display text-xl sm:text-2xl font-black mt-1 ${
                  nbRetards > 0 ? 'text-red-600' : 'text-quasi-noir'
                }`}
              >
                <AnimatedNumber value={nbRetards} />{' '}
                <span className="text-xs font-bold">loyer{nbRetards > 1 ? 's' : ''}</span>
              </p>
              <p className={`text-[11px] mt-1.5 font-bold ${nbRetards > 0 ? 'text-red-700' : 'text-emeraude'}`}>
                {nbRetards > 0 ? `${formatCFA(montantRetard)} FCFA à réclamer` : 'Tous vos locataires sont à jour'}
              </p>
            </Link>
          </InteractiveCard>
        </StaggerItem>

        <StaggerItem>
          <InteractiveCard lift={-5} className="h-full">
            <Link
              href="/mes-annonces"
              className="group block h-full bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs hover:shadow-lg hover:border-indigo-principal/50 transition-all"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-principal flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Building className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-principal transition-colors" />
              </div>
              <p className="text-[11px] font-bold text-ardoise-gris uppercase tracking-wide">
                Mes Maisons
              </p>
              <p className="font-display text-xl sm:text-2xl font-black text-quasi-noir mt-1">
                <AnimatedNumber value={countBiens || 0} />{' '}
                <span className="text-xs font-bold text-ardoise-gris">
                  bien{(countBiens || 0) > 1 ? 's' : ''}
                </span>
              </p>
              <p className="text-[11px] text-ardoise-gris mt-1.5 font-semibold">
                {countBaux || 0} contrat{(countBaux || 0) > 1 ? 's' : ''} actif{(countBaux || 0) > 1 ? 's' : ''}
              </p>
            </Link>
          </InteractiveCard>
        </StaggerItem>

        <StaggerItem>
          <InteractiveCard lift={-5} className="h-full">
            <Link
              href="/demandes"
              className="group block h-full bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs hover:shadow-lg hover:border-safran-accent/80 transition-all"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-xl bg-safran-accent/20 text-amber-800 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Users className="w-5 h-5" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-amber-600 transition-colors" />
              </div>
              <p className="text-[11px] font-bold text-ardoise-gris uppercase tracking-wide">
                Clients intéressés
              </p>
              <p className="font-display text-xl sm:text-2xl font-black text-quasi-noir mt-1">
                <AnimatedNumber value={activeLeads} />{' '}
                <span className="text-xs font-bold text-ardoise-gris">
                  contact{activeLeads > 1 ? 's' : ''}
                </span>
              </p>
              <p className="text-[11px] text-indigo-principal font-bold mt-1.5">
                Appeler ou WhatsApp →
              </p>
            </Link>
          </InteractiveCard>
        </StaggerItem>
      </StaggerGroup>

      {/* SECTION 2 : CENTRE D'ACTIONS PRIORITAIRES */}
      {(nbRetards > 0 || activeLeads > 0) && (
        <FadeIn delay={0.1}>
          <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-xs border-2 border-safran-accent/40 space-y-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-black text-quasi-noir flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                À faire aujourd&apos;hui
              </h2>
              <p className="text-xs sm:text-sm text-ardoise-gris mt-0.5">
                Réglez ces points en quelques secondes :
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {nbRetards > 0 && (
                <div className="flex flex-col justify-between p-5 rounded-2xl bg-red-50/90 border border-red-200 gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="bg-white p-2.5 rounded-xl text-red-600 shadow-2xs shrink-0">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-black text-red-900 text-base">
                        {nbRetards} loyer{nbRetards > 1 ? 's' : ''} en retard ({formatCFA(montantRetard)} FCFA)
                      </h3>
                      <p className="text-xs text-red-700 mt-1 leading-relaxed">
                        Envoyez un rappel poli sur WhatsApp ou marquez un paiement reçu.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/finances"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-black text-xs sm:text-sm shadow-sm transition-colors"
                  >
                    Voir les loyers en retard <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}

              {activeLeads > 0 && (
                <div className="flex flex-col justify-between p-5 rounded-2xl bg-indigo-50/80 border border-indigo-200/80 gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="bg-white p-2.5 rounded-xl text-indigo-principal shadow-2xs shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-black text-indigo-950 text-base">
                        {activeLeads} personne{activeLeads > 1 ? 's' : ''} intéressée{activeLeads > 1 ? 's' : ''}
                      </h3>
                      {urgentLead ? (
                        <p className="text-xs font-bold text-indigo-800 mt-1 truncate">
                          Dernier : {urgentLead.nom_demandeur} ({urgentLead.telephone_demandeur})
                        </p>
                      ) : (
                        <p className="text-xs text-indigo-800 mt-1">
                          Attendent votre appel pour organiser une visite.
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    {urgentLead && (
                      <a
                        href={generateWhatsAppLink(urgentLead.telephone_demandeur, 'premier_contact', {
                          nom: urgentLead.nom_demandeur,
                          bien: Array.isArray(urgentLead.biens)
                            ? urgentLead.biens[0].titre
                            : (urgentLead.biens as { titre?: string })?.titre || '',
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 px-4 py-3 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-xl font-black text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4" /> WhatsApp
                      </a>
                    )}
                    <Link
                      href="/demandes"
                      className="flex-1 px-4 py-3 bg-indigo-principal hover:bg-indigo-800 text-white rounded-xl font-black text-xs sm:text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
                    >
                      Voir tous <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </FadeIn>
      )}

      {/* SECTION 3 : ACTIONS RAPIDES NUMÉROTÉES */}
      <div>
        <FadeIn className="mb-4 px-1">
          <h2 className="font-display font-black text-xl text-quasi-noir">
            Que voulez-vous faire ?
          </h2>
          <p className="text-xs sm:text-sm text-ardoise-gris">
            Appuyez sur une carte pour démarrer immédiatement :
          </p>
        </FadeIn>

        <StaggerGroup stagger={0.08} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              href: '/mes-annonces/nouveau',
              icon: Building,
              iconBg: 'bg-indigo-50 text-indigo-principal',
              hoverBorder: 'hover:border-indigo-principal',
              title: '1. Publier une maison ou chambre',
              desc: 'Ajoutez vos photos et le prix en FCFA pour trouver un locataire ou un acheteur rapidement.',
            },
            {
              href: '/locataires/nouveau',
              icon: Users,
              iconBg: 'bg-emeraude/12 text-emeraude',
              hoverBorder: 'hover:border-emeraude',
              title: '2. Enregistrer un locataire',
              desc: "Notez le nom, le téléphone WhatsApp et la pièce d'identité de la personne qui loue chez vous.",
            },
            {
              href: '/baux/nouveau',
              icon: FileText,
              iconBg: 'bg-purple-50 text-purple-600',
              hoverBorder: 'hover:border-purple-500',
              title: '3. Créer un contrat de location',
              desc: 'Reliez votre maison au locataire et fixez le loyer mensuel pour activer le suivi automatique.',
            },
            {
              href: '/finances',
              icon: Wallet,
              iconBg: 'bg-safran-accent/20 text-amber-800',
              hoverBorder: 'hover:border-safran-accent',
              title: '4. Noter un loyer & envoyer le reçu',
              desc: 'Marquez un mois comme payé et générez une quittance officielle à envoyer sur WhatsApp.',
            },
          ].map((action) => {
            const Icon = action.icon
            return (
              <StaggerItem key={action.href}>
                <InteractiveCard lift={-5}>
                  <Link
                    href={action.href}
                    className={`bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-lg ${action.hoverBorder} transition-all group flex items-start gap-4`}
                  >
                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 ${action.iconBg} rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display font-extrabold text-quasi-noir text-base sm:text-lg mb-1 group-hover:text-indigo-principal transition-colors">
                        {action.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-ardoise-gris leading-relaxed">
                        {action.desc}
                      </p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-principal group-hover:translate-x-1 shrink-0 mt-1 transition-all" />
                  </Link>
                </InteractiveCard>
              </StaggerItem>
            )
          })}
        </StaggerGroup>
      </div>

      {/* SECTION 4 : DERNIERS LOYERS & RAPPELS WHATSAPP */}
      <FadeIn delay={0.12}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/80 shadow-xs">
            {derniersPaiements && derniersPaiements.length > 0 ? (
              <>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h3 className="font-display text-lg font-black text-quasi-noir">
                    Derniers loyers enregistrés
                  </h3>
                  <Link href="/finances" className="text-xs font-bold text-indigo-principal hover:underline">
                    Tout voir →
                  </Link>
                </div>
                <div className="space-y-2.5">
                  {derniersPaiements.map((p: any) => (
                    <Link
                      key={p.id}
                      href={p.statut === 'paye' ? `/baux/${p.bail_id}/quittance/${p.id}` : `/baux/${p.bail_id}`}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-sable-fond/80 hover:bg-indigo-50/60 border border-slate-100 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-quasi-noir text-sm truncate">
                          {p.baux?.locataires?.prenom} {p.baux?.locataires?.nom}
                        </p>
                        <p className="text-xs text-ardoise-gris truncate">
                          {p.baux?.biens?.titre} • {moisNoms[p.mois - 1]} {p.annee}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-black text-sm text-quasi-noir">{formatCFA(p.montant)} F</p>
                        <span
                          className={`inline-block text-[10px] font-black px-2 py-0.5 rounded-full ${
                            p.statut === 'paye'
                              ? 'bg-emeraude/15 text-emeraude'
                              : p.statut === 'en_retard'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-safran-accent/20 text-amber-900'
                          }`}
                        >
                          {p.statut === 'paye' ? 'Payé' : p.statut === 'en_retard' ? 'En retard' : 'En attente'}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-indigo-principal font-black text-xs uppercase tracking-wider mb-2">
                  <HelpCircle className="w-4 h-4" />
                  <span>Guide rapide</span>
                </div>
                <h3 className="font-display text-xl font-black text-quasi-noir mb-4">
                  Comment remplacer votre cahier de loyer ?
                </h3>
                <ol className="space-y-3 text-sm text-quasi-noir/85">
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-principal font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Allez dans <strong>Mes Maisons</strong> pour ajouter votre logement, studio ou chambre.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-principal font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Ajoutez votre locataire dans <strong>Mes Locataires</strong> puis créez son contrat dans{' '}
                      <strong>Contrats</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-principal font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Chaque mois, les loyers se préparent seuls dans <strong>Loyers &amp; Argent</strong> avec envoi de
                      reçu sur <strong>WhatsApp</strong>.
                    </span>
                  </li>
                </ol>
              </>
            )}
          </div>

          <div className="lg:col-span-5 rounded-3xl p-6 sm:p-7 bg-linear-to-br from-emerald-600 via-teal-600 to-indigo-principal text-white flex flex-col justify-between relative overflow-hidden shadow-lg">
            <div className="relative z-10">
              <p className="text-[11px] font-black text-emerald-100 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <BellRing className="w-4 h-4" /> Outil Pro Inclus Gratuitement
              </p>
              <h3 className="font-display text-2xl font-black mb-2 leading-tight">
                Rappels WhatsApp automatiques
              </h3>
              <p className="text-sm text-white/90 mb-6 leading-relaxed">
                Évitez les appels gênants : configurez des messages polis envoyés automatiquement pour les loyers à venir ou en retard.
              </p>
              <Link
                href="/automations"
                className="btn-shimmer inline-flex items-center gap-2 bg-white text-teal-800 px-5 py-3 rounded-xl font-black text-sm hover:scale-[1.03] transition-transform shadow-md"
              >
                <Sparkles className="w-4 h-4 text-safran-accent" />
                Configurer mes rappels
              </Link>
            </div>
            <div className="absolute -bottom-14 -right-14 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          </div>
        </div>
      </FadeIn>
    </div>
  )
}
