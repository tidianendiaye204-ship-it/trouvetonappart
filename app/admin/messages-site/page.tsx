import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Mail, CalendarDays, CheckCircle2, Search } from 'lucide-react'
import type { MessageSite } from '@/types'
import { revalidatePath } from 'next/cache'

export default async function AdminMessagesSitePage() {
  const supabase = await createClient()

  // Fetch messages (hors demandes publiques de recherche logement)
  const { data: messages, error } = await supabase
    .from('messages_contact_site')
    .select('*')
    .neq('sujet', '[DEMANDE_RECHERCHE]')
    .order('created_at', { ascending: false })

  if (error) {
    return <div>Erreur lors du chargement des messages : {error.message}</div>
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir mb-1 flex items-center gap-2.5">
            <Mail className="w-7 h-7 text-indigo-principal" />
            Messages reçus
          </h1>
          <p className="text-ardoise-gris text-sm">
            Messages envoyés depuis la page Aide &amp; Contact.
          </p>
        </div>

        <Link
          href="/recherches-locataires"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-50 text-indigo-principal hover:bg-indigo-principal hover:text-white text-xs font-black transition-colors shrink-0"
        >
          <Search className="w-4 h-4" />
          Gérer les recherches locataires
        </Link>
      </div>

      <div className="bg-white rounded-3xl shadow-xs border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-max">
            <thead>
              <tr className="bg-sable-fond/50 text-ardoise-gris text-xs uppercase tracking-wider">
                <th className="p-4 font-bold rounded-tl-3xl">Date</th>
                <th className="p-4 font-bold">Expéditeur</th>
                <th className="p-4 font-bold">Sujet & Message</th>
                <th className="p-4 font-bold text-center">Statut</th>
                <th className="p-4 font-bold rounded-tr-3xl text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ardoise-gris/10">
              {messages?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-ardoise-gris">
                    Aucun message reçu pour le moment.
                  </td>
                </tr>
              ) : null}

              {messages?.map((msg: MessageSite) => (
                <tr key={msg.id} className={`hover:bg-sable-fond/30 transition-colors ${!msg.lu ? 'bg-indigo-50/30' : ''}`}>
                  <td className="p-4 whitespace-nowrap align-top">
                    <div className="flex items-center gap-2 text-sm text-quasi-noir font-medium">
                      <CalendarDays className="w-4 h-4 text-ardoise-gris" />
                      {new Date(msg.created_at).toLocaleDateString('fr-FR', {
                        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </div>
                  </td>
                  <td className="p-4 align-top">
                    <p className={`text-sm text-quasi-noir ${!msg.lu ? 'font-bold' : 'font-medium'}`}>{msg.nom}</p>
                    <a href={`mailto:${msg.email}`} className="text-xs text-indigo-principal hover:underline">
                      {msg.email}
                    </a>
                  </td>
                  <td className="p-4 max-w-md align-top">
                    <p className={`text-sm text-quasi-noir mb-1 ${!msg.lu ? 'font-bold' : 'font-medium'}`}>
                      {msg.sujet}
                    </p>
                    <p className="text-sm text-ardoise-gris whitespace-pre-wrap">
                      {msg.message}
                    </p>
                  </td>
                  <td className="p-4 text-center align-top">
                    {msg.lu ? (
                      <span className="inline-flex px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-100 text-green-700">
                        Lu
                      </span>
                    ) : (
                      <span className="inline-flex px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-orange-100 text-orange-700">
                        Nouveau
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right align-top">
                    {!msg.lu && (
                      <form action={async () => {
                        'use server'
                        const supabase = await createClient()
                        await supabase.from('messages_contact_site').update({ lu: true }).eq('id', msg.id)
                        revalidatePath('/admin/messages-site')
                      }}>
                        <button type="submit" className="text-xs bg-white border border-ardoise-gris/20 hover:border-indigo-principal hover:text-indigo-principal text-ardoise-gris font-bold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 ml-auto">
                          <CheckCircle2 className="w-4 h-4" />
                          Marquer lu
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
