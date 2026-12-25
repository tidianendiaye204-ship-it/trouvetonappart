import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Users, PlusCircle, ArrowLeft, Mail, Phone, MessageCircle } from 'lucide-react'
import BoutonSupprimerLocataire from '@/components/BoutonSupprimerLocataire'
import BoutonLienPortail from '@/components/BoutonLienPortail'
import { formatWhatsAppNumber } from '@/lib/whatsapp'

export default async function LocatairesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: locataires } = await supabase
    .from('locataires')
    .select('*')
    .eq('proprietaire_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="text-ardoise-gris hover:text-indigo-principal inline-flex items-center gap-2 text-sm font-bold w-fit transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à l&apos;accueil propriétaire
        </Link>

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-quasi-noir">
              Mes Locataires
            </h1>
            <p className="text-ardoise-gris mt-1 text-sm sm:text-base">
              Retrouvez ici toutes les personnes qui habitent dans vos maisons, avec leur téléphone et leur lien de suivi.
            </p>
          </div>
          <Link
            href="/locataires/nouveau"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white px-6 py-3.5 font-black shadow-md transition-all active:scale-95 text-sm shrink-0"
          >
            <PlusCircle className="w-5 h-5 text-safran-accent" />
            Ajouter un locataire
          </Link>
        </div>
      </div>

      {!locataires || locataires.length === 0 ? (
        <div className="text-center py-16 sm:py-20 px-4 bg-white rounded-3xl border-2 border-dashed border-slate-200">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-principal rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xs">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="font-display text-xl font-black text-quasi-noir mb-2">
            Aucun locataire enregistré
          </h3>
          <p className="text-ardoise-gris mb-6 max-w-md mx-auto text-sm">
            Enregistrez le nom et le numéro de téléphone de votre premier locataire pour suivre ses loyers et lui envoyer ses reçus.
          </p>
          <Link
            href="/locataires/nouveau"
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-principal text-white px-6 py-3.5 font-black shadow-md hover:bg-indigo-800 transition-all text-sm"
          >
            <PlusCircle className="w-5 h-5 text-safran-accent" />
            Enregistrer un locataire
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
          {/* VUE MOBILE EN CARTES */}
          <div className="md:hidden divide-y divide-slate-100">
            {locataires.map((locataire) => (
              <div key={locataire.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-principal font-black flex items-center justify-center shrink-0">
                      {(locataire.prenom || locataire.nom || 'L').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-black text-quasi-noir text-base truncate">
                        {locataire.prenom} {locataire.nom}
                      </p>
                      <p className="text-xs text-ardoise-gris">
                        {locataire.cni ? `CNI : ${locataire.cni}` : 'CNI non renseignée'}
                      </p>
                    </div>
                  </div>
                  <BoutonSupprimerLocataire id={locataire.id} />
                </div>

                {locataire.notes && (
                  <p className="text-xs text-ardoise-gris bg-sable-fond rounded-xl px-3 py-2">
                    {locataire.notes}
                  </p>
                )}

                <div className="flex gap-2">
                  {locataire.telephone && (
                    <>
                      <a
                        href={`tel:${locataire.telephone}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-indigo-50 text-indigo-principal font-black text-xs"
                      >
                        <Phone className="w-3.5 h-3.5" /> Appeler
                      </a>
                      <a
                        href={`https://wa.me/${formatWhatsAppNumber(locataire.telephone)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#25D366] text-white font-black text-xs"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </a>
                    </>
                  )}
                </div>

                {locataire.access_token && (
                  <div className="pt-1">
                    <BoutonLienPortail token={locataire.access_token} prenom={locataire.prenom} />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* VUE DESKTOP EN TABLEAU */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm text-ardoise-gris">
              <thead className="bg-sable-fond/60 border-b border-slate-100 text-quasi-noir text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-bold">Nom du Locataire</th>
                  <th className="px-6 py-4 font-bold">Téléphone &amp; WhatsApp</th>
                  <th className="px-6 py-4 font-bold">Numéro CNI / Pièce</th>
                  <th className="px-6 py-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {locataires.map((locataire) => (
                  <tr key={locataire.id} className="hover:bg-sable-fond/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-principal font-black flex items-center justify-center shrink-0">
                          {(locataire.prenom || locataire.nom || 'L').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-quasi-noir text-base">
                            {locataire.prenom} {locataire.nom}
                          </div>
                          {locataire.notes && (
                            <div className="text-xs text-ardoise-gris/80 mt-0.5 truncate max-w-xs">
                              {locataire.notes}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={`tel:${locataire.telephone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-principal font-bold text-xs hover:bg-indigo-principal hover:text-white transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" /> {locataire.telephone}
                        </a>
                        {locataire.telephone && (
                          <a
                            href={`https://wa.me/${formatWhatsAppNumber(locataire.telephone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366]/15 text-[#15803d] font-bold text-xs hover:bg-[#25D366] hover:text-white transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        )}
                      </div>
                      {locataire.email && (
                        <a
                          href={`mailto:${locataire.email}`}
                          className="flex items-center gap-1.5 text-xs text-ardoise-gris mt-1.5 hover:text-indigo-principal"
                        >
                          <Mail className="w-3 h-3" /> {locataire.email}
                        </a>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {locataire.cni || <span className="text-ardoise-gris/50 italic">Non noté</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end gap-2">
                        <BoutonSupprimerLocataire id={locataire.id} />
                        {locataire.access_token && (
                          <BoutonLienPortail token={locataire.access_token} prenom={locataire.prenom} />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
