import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Building, Users, Wallet, AlertCircle, FileText, ArrowRight, BellRing, MessageCircle, Phone, PlusCircle, CheckCircle2, HelpCircle } from 'lucide-react'
import Link from 'next/link'
import { generateWhatsAppLink } from '@/lib/whatsapp'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Récupérer le nom du propriétaire
  const { data: profile } = await supabase
    .from('profiles')
    .select('nom')
    .eq('id', user.id)
    .single()

  // Générer automatiquement les échéances de loyers du mois en cours
  await supabase.rpc('generer_paiements_automatiques', { p_proprietaire_id: user.id })

  // 1. STATS MAISONS (BIENS)
  const { count: countBiens } = await supabase
    .from('biens')
    .select('*', { count: 'exact', head: true })
    .eq('proprietaire_id', user.id)

  // 2. STATS CONTRATS ACTIFS (Corrigé : jointure via biens.proprietaire_id)
  const { count: countBaux } = await supabase
    .from('baux')
    .select('*, biens!inner(proprietaire_id)', { count: 'exact', head: true })
    .eq('biens.proprietaire_id', user.id)
    .eq('statut', 'actif')

  // 3. PERSONNES INTÉRESSÉES (Demandes)
  const { data: leads } = await supabase
    .from('contacts_demandes')
    .select('id, statut, prochaine_relance, nom_demandeur, telephone_demandeur, biens!inner(titre, proprietaire_id)')
    .eq('biens.proprietaire_id', user.id)
    .not('statut', 'in', '("converti","perdu")')
    .order('created_at', { ascending: false })
  
  const activeLeads = leads?.length || 0
  const now = new Date()
  const urgentLead = leads?.find(l => l.prochaine_relance && new Date(l.prochaine_relance) <= now) || leads?.[0]

  // 4. LOYERS & RETARDS (Corrigé : jointure via baux -> biens)
  const moisActuel = new Date().getMonth() + 1
  const anneeActuelle = new Date().getFullYear()

  const { data: paiements } = await supabase
    .from('paiements')
    .select('id, montant, statut, mois, annee, baux!inner(biens!inner(proprietaire_id))')
    .eq('baux.biens.proprietaire_id', user.id)

  let encaisseMois = 0
  let attenteMois = 0
  let nbRetards = 0
  let montantRetard = 0

  if (paiements) {
    paiements.forEach(p => {
      const m = Number(p.montant) || 0
      if (p.mois === moisActuel && p.annee === anneeActuelle) {
        if (p.statut === 'paye') encaisseMois += m
        if (p.statut === 'en_attente') attenteMois += m
      }
      const isPastMonth = p.annee < anneeActuelle || (p.annee === anneeActuelle && p.mois < moisActuel)
      if (p.statut === 'en_retard' || (p.statut === 'en_attente' && isPastMonth)) {
        nbRetards += 1
        montantRetard += m
      }
    })
  }

  const formatCFA = (n: number) => new Intl.NumberFormat('fr-SN').format(n)

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-6xl mx-auto">
      
      {/* EN-TÊTE CHALEUREUX ET CLAIR */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ardoise-gris/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block bg-indigo-50 text-indigo-principal text-xs font-bold px-3 py-1 rounded-full mb-2">
            Espace Propriétaire & Bailleur
          </span>
          <h1 className="font-display text-2xl sm:text-4xl font-black text-quasi-noir">
            Bonjour {profile?.nom ? profile.nom : ''} 👋
          </h1>
          <p className="text-ardoise-gris text-base sm:text-lg mt-1">
            Voici le résumé simple de vos maisons, de vos clients et de vos loyers.
          </p>
        </div>
        <Link 
          href="/mes-annonces/nouveau"
          className="inline-flex items-center justify-center gap-2 bg-indigo-principal hover:bg-indigo-600 text-white font-bold px-6 py-3.5 rounded-2xl shadow-md transition-all shrink-0 text-sm sm:text-base"
        >
          <PlusCircle className="w-5 h-5" />
          Publier une maison
        </Link>
      </div>

      {/* SECTION 1 : LES 4 CHIFFRES IMPORTANTS (En mots très simples) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Carte 1 : Loyers reçus */}
        <Link href="/finances" className="bg-white rounded-3xl p-5 border border-ardoise-gris/15 shadow-sm hover:border-emeraude transition-all">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emeraude/15 text-emeraude flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-ardoise-gris uppercase">Loyers reçus (ce mois)</span>
          </div>
          <p className="font-display text-2xl font-black text-quasi-noir">
            {formatCFA(encaisseMois)} <span className="text-sm font-bold text-ardoise-gris">FCFA</span>
          </p>
          <p className="text-xs text-ardoise-gris mt-2 font-medium">
            {attenteMois > 0 ? `⏳ Reste à recevoir : ${formatCFA(attenteMois)} FCFA` : '✅ Aucun loyer en attente ce mois'}
          </p>
        </Link>

        {/* Carte 2 : Loyers en retard */}
        <Link href="/finances" className={`rounded-3xl p-5 border shadow-sm transition-all ${nbRetards > 0 ? 'bg-red-50 border-red-200 hover:border-red-400' : 'bg-white border-ardoise-gris/15'}`}>
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${nbRetards > 0 ? 'bg-red-100 text-red-600' : 'bg-emeraude/15 text-emeraude'}`}>
              {nbRetards > 0 ? <AlertCircle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
            </div>
            <span className="text-xs font-bold text-ardoise-gris uppercase">Loyers en retard</span>
          </div>
          <p className={`font-display text-2xl font-black ${nbRetards > 0 ? 'text-red-600' : 'text-quasi-noir'}`}>
            {nbRetards} <span className="text-sm font-bold">loyer{nbRetards > 1 ? 's' : ''}</span>
          </p>
          <p className={`text-xs mt-2 font-bold ${nbRetards > 0 ? 'text-red-700' : 'text-emeraude'}`}>
            {nbRetards > 0 ? `⚠️ Total : ${formatCFA(montantRetard)} FCFA à réclamer` : '✅ Tous vos locataires sont à jour'}
          </p>
        </Link>

        {/* Carte 3 : Mes Maisons */}
        <Link href="/mes-annonces" className="bg-white rounded-3xl p-5 border border-ardoise-gris/15 shadow-sm hover:border-indigo-principal transition-all">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-principal flex items-center justify-center">
              <Building className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-ardoise-gris uppercase">Mes Maisons & Biens</span>
          </div>
          <p className="font-display text-2xl font-black text-quasi-noir">
            {countBiens || 0} <span className="text-sm font-bold text-ardoise-gris">annonce{(countBiens || 0) > 1 ? 's' : ''}</span>
          </p>
          <p className="text-xs text-ardoise-gris mt-2 font-medium">
            📄 {countBaux || 0} contrat{(countBaux || 0) > 1 ? 's' : ''} de location en cours
          </p>
        </Link>

        {/* Carte 4 : Clients intéressés */}
        <Link href="/demandes" className="bg-white rounded-3xl p-5 border border-ardoise-gris/15 shadow-sm hover:border-safran-accent transition-all">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-safran-accent/20 text-quasi-noir flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-ardoise-gris uppercase">Clients intéressés</span>
          </div>
          <p className="font-display text-2xl font-black text-quasi-noir">
            {activeLeads} <span className="text-sm font-bold text-ardoise-gris">personne{activeLeads > 1 ? 's' : ''}</span>
          </p>
          <p className="text-xs text-indigo-principal font-bold mt-2 flex items-center gap-1">
            Voir qui veut visiter <ArrowRight className="w-3.5 h-3.5" />
          </p>
        </Link>

      </div>

      {/* SECTION 2 : CE QUI DEMANDE VOTRE ATTENTION AUJOURD'HUI */}
      {(nbRetards > 0 || activeLeads > 0) && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border-2 border-safran-accent/40">
          <h2 className="font-display text-xl font-black text-quasi-noir mb-2 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
            Important : À faire aujourd&apos;hui
          </h2>
          <p className="text-sm text-ardoise-gris mb-5">
            Appuyez sur les boutons ci-dessous pour régler ces points rapidement :
          </p>

          <div className="space-y-4">
            {nbRetards > 0 && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 rounded-2xl bg-red-50 border border-red-200 gap-4">
                <div className="flex items-center gap-4">
                  <div className="bg-white p-3 rounded-xl text-red-600 shadow-sm shrink-0">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-red-800 text-lg">
                      {nbRetards} loyer{nbRetards > 1 ? 's' : ''} non payé{nbRetards > 1 ? 's' : ''} ({formatCFA(montantRetard)} FCFA)
                    </h3>
                    <p className="text-sm text-red-700 mt-0.5">
                      Vous pouvez envoyer un message de rappel sur WhatsApp ou noter un paiement reçu.
                    </p>
                  </div>
                </div>
                <Link 
                  href="/finances" 
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 bg-red-600 text-white rounded-xl font-bold text-sm shadow-sm hover:bg-red-700 transition-colors shrink-0"
                >
                  Voir les loyers en retard <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}

            {activeLeads > 0 && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 rounded-2xl bg-indigo-50 border border-indigo-200 gap-4">
                <div className="flex items-center gap-4">
                  <div className="bg-white p-3 rounded-xl text-indigo-principal shadow-sm shrink-0">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-indigo-950 text-lg">
                      {activeLeads} personne{activeLeads > 1 ? 's' : ''} intéressée{activeLeads > 1 ? 's' : ''} par vos annonces
                    </h3>
                    {urgentLead ? (
                      <p className="text-sm font-bold text-indigo-800 mt-0.5">
                        Dernier client : {urgentLead.nom_demandeur} ({urgentLead.telephone_demandeur})
                      </p>
                    ) : (
                      <p className="text-sm text-indigo-800 mt-0.5">
                        Ces personnes attendent votre appel ou message WhatsApp pour visiter.
                      </p>
                    )}
                  </div>
                </div>
                <div className="w-full sm:w-auto flex flex-wrap items-center gap-2 shrink-0">
                  {urgentLead && (
                    <a 
                      href={generateWhatsAppLink(urgentLead.telephone_demandeur, 'premier_contact', { 
                        nom: urgentLead.nom_demandeur, 
                        bien: Array.isArray(urgentLead.biens) ? urgentLead.biens[0].titre : (urgentLead.biens as any).titre 
                      })}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-none px-4 py-3 bg-[#25D366] text-white rounded-xl font-bold text-sm shadow-sm hover:brightness-105 transition-all flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" /> Écrire sur WhatsApp
                    </a>
                  )}
                  <Link 
                    href="/demandes" 
                    className="flex-1 sm:flex-none px-5 py-3 bg-indigo-principal text-white rounded-xl font-bold text-sm shadow-sm hover:bg-indigo-600 transition-colors flex items-center justify-center gap-2"
                  >
                    Voir tous les clients <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 3 : QUE VOULEZ-VOUS FAIRE ? (4 gros boutons très explicites) */}
      <div>
        <h2 className="font-display font-black text-xl text-quasi-noir mb-1 px-1">
          Que voulez-vous faire maintenant ?
        </h2>
        <p className="text-sm text-ardoise-gris mb-4 px-1">
          Appuyez sur l&apos;action de votre choix :
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          <Link href="/mes-annonces/nouveau" className="bg-white p-6 rounded-3xl border border-ardoise-gris/15 shadow-sm hover:shadow-md hover:border-indigo-principal transition-all group flex items-start gap-4">
            <div className="w-14 h-14 bg-indigo-50 text-indigo-principal rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Building className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-quasi-noir text-lg mb-1 group-hover:text-indigo-principal transition-colors">
                1. Publier une maison ou chambre
              </h3>
              <p className="text-sm text-ardoise-gris leading-relaxed">
                Mettre des photos et le prix en FCFA pour trouver rapidement un locataire ou un acheteur.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-ardoise-gris/40 group-hover:text-indigo-principal shrink-0 mt-1" />
          </Link>

          <Link href="/locataires/nouveau" className="bg-white p-6 rounded-3xl border border-ardoise-gris/15 shadow-sm hover:shadow-md hover:border-emeraude transition-all group flex items-start gap-4">
            <div className="w-14 h-14 bg-emeraude/10 text-emeraude rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Users className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-quasi-noir text-lg mb-1 group-hover:text-emeraude transition-colors">
                2. Enregistrer un locataire
              </h3>
              <p className="text-sm text-ardoise-gris leading-relaxed">
                Noter le nom, le prénom et le numéro de téléphone d&apos;une personne qui loue chez vous.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-ardoise-gris/40 group-hover:text-emeraude shrink-0 mt-1" />
          </Link>

          <Link href="/baux/nouveau" className="bg-white p-6 rounded-3xl border border-ardoise-gris/15 shadow-sm hover:shadow-md hover:border-indigo-principal transition-all group flex items-start gap-4">
            <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <FileText className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-quasi-noir text-lg mb-1 group-hover:text-purple-600 transition-colors">
                3. Créer un contrat de location
              </h3>
              <p className="text-sm text-ardoise-gris leading-relaxed">
                Choisir la maison, le locataire et le prix du loyer par mois pour activer le suivi automatique.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-ardoise-gris/40 group-hover:text-purple-600 shrink-0 mt-1" />
          </Link>

          <Link href="/finances" className="bg-white p-6 rounded-3xl border border-ardoise-gris/15 shadow-sm hover:shadow-md hover:border-safran-accent transition-all group flex items-start gap-4">
            <div className="w-14 h-14 bg-safran-accent/15 text-quasi-noir rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Wallet className="w-7 h-7" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-quasi-noir text-lg mb-1">
                4. Noter un loyer payé & Reçu
              </h3>
              <p className="text-sm text-ardoise-gris leading-relaxed">
                Marquer qu&apos;un locataire a payé son mois et lui envoyer son reçu (quittance) ou un rappel WhatsApp.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-ardoise-gris/40 group-hover:text-quasi-noir shrink-0 mt-1" />
          </Link>

        </div>
      </div>

      {/* SECTION 4 : RAPPELS AUTOMATIQUES WHATSAPP & AIDE SIMPLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-ardoise-gris/15 shadow-sm">
          <div className="flex items-center gap-2 text-indigo-principal font-bold text-sm mb-2">
            <HelpCircle className="w-5 h-5" />
            <span>Petit guide pour bien démarrer</span>
          </div>
          <h3 className="font-display text-xl font-bold text-quasi-noir mb-4">
            Comment gérer vos loyers sans cahier ?
          </h3>
          <ol className="space-y-3 text-sm text-quasi-noir/85">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-principal font-black text-xs flex items-center justify-center shrink-0 mt-0.5">1</span>
              <span>Allez dans <strong>Mes Maisons</strong> pour ajouter votre maison, appartement ou chambre.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-principal font-black text-xs flex items-center justify-center shrink-0 mt-0.5">2</span>
              <span>Quand vous avez un locataire, ajoutez son nom dans <strong>Mes Locataires</strong> puis créez son contrat dans <strong>Contrats</strong>.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-principal font-black text-xs flex items-center justify-center shrink-0 mt-0.5">3</span>
              <span>Chaque mois, l&apos;application prépare le loyer toute seule dans <strong>Loyers & Argent</strong> : vous voyez qui a payé et vous pouvez envoyer un rappel sur <strong>WhatsApp</strong> en 1 clic !</span>
            </li>
          </ol>
        </div>

        <div className="lg:col-span-5 rounded-3xl p-6 sm:p-8 bg-linear-to-br from-indigo-principal to-violet-700 text-white flex flex-col justify-between relative overflow-hidden shadow-lg">
          <div className="relative z-10">
            <p className="text-xs font-bold text-white/80 uppercase tracking-wider mb-2 flex items-center gap-2">
              <BellRing className="w-4 h-4" /> Messages Automatiques
            </p>
            <h3 className="text-2xl font-black mb-2">Ne courez plus après vos loyers !</h3>
            <p className="text-sm text-white/90 mb-6 leading-relaxed">
              Activez les rappels automatiques : l&apos;application envoie un message poli sur WhatsApp ou Email quand un loyer est en retard.
            </p>
            <Link href="/automations" className="inline-flex items-center gap-2 bg-white text-indigo-principal px-5 py-3 rounded-xl font-bold text-sm hover:scale-105 transition-transform shadow-md">
              Activer les rappels automatiques <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none"></div>
        </div>

      </div>

    </div>
  )
}
