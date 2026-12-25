import { createClient } from '@/lib/supabase/server'
import {
  Activity,
  Users,
  Home,
  ShieldAlert,
  MessageCircle,
  Star,
  ArrowRight,
  Gift,
  Mail,
  BarChart3,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react'
import Link from 'next/link'
import { APP_FREE_MODE } from '@/lib/config/pricing'

export default async function AdminDashboard() {
  const supabase = await createClient()
  const nowIso = new Date().toISOString()

  const [
    { count: countUsers },
    { count: countBiensAttente },
    { count: countBiensTotal },
    { count: countBiensBoostes },
    { count: countSignalementsNouveaux },
    { count: countLeads },
    { count: countMessagesNonLus },
    { data: derniersBiens },
    { data: derniersUsers },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('biens').select('*', { count: 'exact', head: true }).eq('statut_moderation', 'en_attente'),
    supabase.from('biens').select('*', { count: 'exact', head: true }),
    supabase.from('biens').select('*', { count: 'exact', head: true }).gt('sponsorise_jusqu_a', nowIso),
    supabase.from('signalements').select('*', { count: 'exact', head: true }).eq('statut', 'nouveau'),
    supabase.from('contacts_demandes').select('*', { count: 'exact', head: true }),
    supabase.from('messages_contact_site').select('*', { count: 'exact', head: true }).eq('lu', false),
    supabase
      .from('biens')
      .select('id, titre, ville, prix, transaction, statut_moderation, sponsorise_jusqu_a, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('profiles')
      .select('id, nom, telephone, role, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  const formatCFA = (n: number) => new Intl.NumberFormat('fr-SN').format(n)

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* HERO ADMIN */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-quasi-noir via-[#141E5C] to-indigo-principal text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute -top-20 -right-16 w-72 h-72 bg-safran-accent/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-white/12 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider text-safran-accent">
                Centre de Pilotage
              </span>
              {APP_FREE_MODE && (
                <span className="inline-flex items-center gap-1 bg-emeraude/25 border border-emeraude/40 px-3 py-1 rounded-full text-[11px] font-black text-emerald-200">
                  <Gift className="w-3.5 h-3.5" /> App 100 % gratuite actuellement
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-black tracking-tight">
              Tableau de bord Admin
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl">
              Modérez les annonces, gérez les propriétaires et réinitialisez les mots de passe ou activez la 1ère page en 1 clic.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/admin/annonces"
              className="inline-flex items-center gap-2 bg-safran-accent hover:bg-amber-400 text-quasi-noir font-black px-5 py-3 rounded-2xl text-sm shadow-md transition-all"
            >
              <Home className="w-4 h-4" /> Modérer annonces
            </Link>
            <Link
              href="/admin/utilisateurs"
              className="inline-flex items-center gap-2 bg-white/12 hover:bg-white/20 text-white border border-white/20 font-bold px-5 py-3 rounded-2xl text-sm transition-all"
            >
              <Users className="w-4 h-4" /> Utilisateurs
            </Link>
          </div>
        </div>
      </div>

      {/* GRILLE DE 6 KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
        <Link
          href="/admin/utilisateurs"
          className="group bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-indigo-principal/40 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-principal rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-principal transition-colors" />
          </div>
          <p className="text-[11px] font-bold text-ardoise-gris uppercase tracking-wider">Comptes inscrits</p>
          <p className="font-display text-2xl sm:text-3xl font-black text-quasi-noir mt-1">{countUsers || 0}</p>
          <p className="text-xs text-indigo-principal font-bold mt-1.5">Gérer &amp; mots de passe</p>
        </Link>

        <Link
          href="/admin/annonces"
          className="group bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-safran-accent/60 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-safran-accent/15 text-amber-800 rounded-xl flex items-center justify-center">
              <Home className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-amber-600 transition-colors" />
          </div>
          <p className="text-[11px] font-bold text-ardoise-gris uppercase tracking-wider">Toutes les annonces</p>
          <p className="font-display text-2xl sm:text-3xl font-black text-quasi-noir mt-1">{countBiensTotal || 0}</p>
          <p className="text-xs text-amber-800 font-bold mt-1.5 flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-safran-accent text-safran-accent" />
            {countBiensBoostes || 0} en 1ère page
          </p>
        </Link>

        <Link
          href="/admin/annonces"
          className={`group rounded-3xl p-5 border shadow-xs hover:shadow-md transition-all ${
            (countBiensAttente || 0) > 0
              ? 'bg-blue-50 border-blue-200 hover:border-blue-400'
              : 'bg-white border-slate-200/80'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            {(countBiensAttente || 0) > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping" />
            )}
          </div>
          <p className="text-[11px] font-bold text-ardoise-gris uppercase tracking-wider">À vérifier</p>
          <p className="font-display text-2xl sm:text-3xl font-black text-quasi-noir mt-1">{countBiensAttente || 0}</p>
          <p className="text-xs text-blue-700 font-bold mt-1.5">
            {(countBiensAttente || 0) > 0 ? 'Valider ou refuser' : 'Tout est vérifié'}
          </p>
        </Link>

        <Link
          href="/admin/signalements"
          className={`group rounded-3xl p-5 border shadow-xs hover:shadow-md transition-all ${
            (countSignalementsNouveaux || 0) > 0
              ? 'bg-red-50 border-red-200 hover:border-red-400'
              : 'bg-white border-slate-200/80'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-red-100 text-red-600 rounded-xl flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-red-500 transition-colors" />
          </div>
          <p className="text-[11px] font-bold text-ardoise-gris uppercase tracking-wider">Signalements</p>
          <p className="font-display text-2xl sm:text-3xl font-black text-quasi-noir mt-1">{countSignalementsNouveaux || 0}</p>
          <p className="text-xs text-red-600 font-bold mt-1.5">Voir les alertes</p>
        </Link>

        <Link
          href="/admin/contacts"
          className="group bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emeraude/50 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-emeraude/15 text-emeraude rounded-xl flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-emeraude transition-colors" />
          </div>
          <p className="text-[11px] font-bold text-ardoise-gris uppercase tracking-wider">Contacts générés</p>
          <p className="font-display text-2xl sm:text-3xl font-black text-quasi-noir mt-1">{countLeads || 0}</p>
          <p className="text-xs text-emeraude font-bold mt-1.5">Leads clients →</p>
        </Link>

        <Link
          href="/admin/messages-site"
          className="group bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-purple-400/50 transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-purple-600 transition-colors" />
          </div>
          <p className="text-[11px] font-bold text-ardoise-gris uppercase tracking-wider">Messages non lus</p>
          <p className="font-display text-2xl sm:text-3xl font-black text-quasi-noir mt-1">{countMessagesNonLus || 0}</p>
          <p className="text-xs text-purple-600 font-bold mt-1.5">Support site →</p>
        </Link>
      </div>

      {/* APERÇU EN DIRECT : DERNIÈRES ANNONCES & DERNIERS INSCRITS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-black text-quasi-noir">
              Dernières annonces ajoutées
            </h2>
            <Link href="/admin/annonces" className="text-xs font-bold text-indigo-principal hover:underline">
              Tout gérer →
            </Link>
          </div>
          {!derniersBiens || derniersBiens.length === 0 ? (
            <p className="text-sm text-ardoise-gris py-8 text-center">Aucune annonce pour le moment.</p>
          ) : (
            <div className="space-y-2.5">
              {derniersBiens.map((b) => {
                const booste = b.sponsorise_jusqu_a && new Date(b.sponsorise_jusqu_a) > new Date()
                return (
                  <Link
                    key={b.id}
                    href={`/annonce/${b.id}`}
                    target="_blank"
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-sable-fond/70 hover:bg-indigo-50/60 border border-slate-100 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-sm text-quasi-noir truncate">{b.titre}</p>
                        {booste && <Star className="w-3.5 h-3.5 fill-safran-accent text-safran-accent shrink-0" />}
                      </div>
                      <p className="text-xs text-ardoise-gris">
                        {b.ville || 'Sénégal'} • {formatCFA(b.prix)} FCFA
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase shrink-0 ${
                        b.statut_moderation === 'valide'
                          ? 'bg-emeraude/15 text-emeraude'
                          : b.statut_moderation === 'rejete' || b.statut_moderation === 'suspendu'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-safran-accent/20 text-amber-900'
                      }`}
                    >
                      {b.statut_moderation ? b.statut_moderation.replace('_', ' ') : 'en attente'}
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-black text-quasi-noir">
              Derniers comptes inscrits
            </h2>
            <Link href="/admin/utilisateurs" className="text-xs font-bold text-indigo-principal hover:underline">
              Tout voir →
            </Link>
          </div>
          {!derniersUsers || derniersUsers.length === 0 ? (
            <p className="text-sm text-ardoise-gris py-8 text-center">Aucun utilisateur pour le moment.</p>
          ) : (
            <div className="space-y-2.5">
              {derniersUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-sable-fond/70 border border-slate-100"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-indigo-principal/10 text-indigo-principal font-black text-sm flex items-center justify-center shrink-0">
                      {(u.nom || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-quasi-noir truncate">{u.nom}</p>
                      <p className="text-xs text-ardoise-gris truncate">
                        {u.telephone || 'Sans numéro'} • {new Date(u.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-white border border-slate-200 text-quasi-noir shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-emeraude" />
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RACCOURCIS RAPIDES */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-wrap items-center gap-3">
        <span className="text-xs font-black uppercase tracking-wider text-ardoise-gris mr-2">
          Accès rapides :
        </span>
        <Link
          href="/admin/analytics"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sable-fond hover:bg-indigo-50 text-xs font-bold text-quasi-noir hover:text-indigo-principal transition-colors"
        >
          <BarChart3 className="w-3.5 h-3.5" /> Statistiques
        </Link>
        <Link
          href="/admin/transactions"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sable-fond hover:bg-indigo-50 text-xs font-bold text-quasi-noir hover:text-indigo-principal transition-colors"
        >
          Paiements &amp; Boosts
        </Link>
        <Link
          href="/admin/logs"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sable-fond hover:bg-indigo-50 text-xs font-bold text-quasi-noir hover:text-indigo-principal transition-colors"
        >
          Historique Admin
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sable-fond hover:bg-indigo-50 text-xs font-bold text-quasi-noir hover:text-indigo-principal transition-colors ml-auto"
        >
          Ouvrir le site <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  )
}
