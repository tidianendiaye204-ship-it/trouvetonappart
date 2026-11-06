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
        <Link href="/dashboard" className="text-ardoise-gris hover:text-quasi-noir flex items-center gap-2 text-sm font-bold w-fit transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Retour à l&apos;accueil propriétaire
        </Link>
      </div>

      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-ardoise-gris/15 shadow-sm">
        <div>
          <h1 className="font-display text-3xl font-black text-quasi-noir">Mes Locataires</h1>
          <p className="text-ardoise-gris mt-1 text-base">
            Retrouvez ici toutes les personnes qui habitent dans vos maisons, avec leur téléphone et leur lien de suivi.
          </p>
        </div>
        <div className="flex gap-3 shrink-0">
          <Link
            href="/locataires/nouveau"
            className="flex items-center gap-2 rounded-2xl bg-indigo-principal text-white px-6 py-3.5 font-bold shadow-md hover:bg-indigo-600 transition-all active:scale-95 text-sm sm:text-base"
          >
            <PlusCircle className="w-5 h-5" />
            Ajouter un locataire
          </Link>
        </div>
      </div>

      {!locataires || locataires.length === 0 ? (
        <div className="text-center py-20 px-4 bg-white rounded-3xl border-2 border-dashed border-ardoise-gris/30">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-principal rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Users className="w-8 h-8" />
          </div>
          <h3 className="font-display text-xl font-bold text-quasi-noir mb-2">Aucun locataire enregistré</h3>
          <p className="text-ardoise-gris mb-6 max-w-md mx-auto">
            Enregistrez le nom et le numéro de téléphone de votre premier locataire pour suivre ses loyers et lui envoyer ses reçus.
          </p>
          <Link href="/locataires/nouveau" className="inline-flex items-center gap-2 rounded-2xl bg-indigo-principal text-white px-6 py-3.5 font-bold shadow-md hover:bg-indigo-600 transition-all">
            <PlusCircle className="w-5 h-5" />
            Enregistrer un locataire
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-ardoise-gris/15 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-ardoise-gris">
              <thead className="bg-sable-fond border-b border-ardoise-gris/10 text-quasi-noir">
                <tr>
                  <th className="px-6 py-4 font-bold font-display">Nom du Locataire</th>
                  <th className="px-6 py-4 font-bold font-display">Téléphone & WhatsApp</th>
                  <th className="px-6 py-4 font-bold font-display">Numéro CNI / Pièce</th>
                  <th className="px-6 py-4 font-bold font-display text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ardoise-gris/10">
                {locataires.map((locataire) => (
                  <tr key={locataire.id} className="hover:bg-sable-fond/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-quasi-noir text-base">👤 {locataire.prenom} {locataire.nom}</div>
                      {locataire.notes && <div className="text-xs text-ardoise-gris/80 mt-1 truncate max-w-xs">{locataire.notes}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <a href={`tel:${locataire.telephone}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-principal font-bold text-xs hover:bg-indigo-principal hover:text-white transition-colors">
                          <Phone className="w-3.5 h-3.5" /> {locataire.telephone}
                        </a>
                        {locataire.telephone && (
                          <a 
                            href={`https://wa.me/${formatWhatsAppNumber(locataire.telephone)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366]/15 text-[#1da851] font-bold text-xs hover:bg-[#25D366] hover:text-white transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        )}
                      </div>
                      {locataire.email && (
                        <a href={`mailto:${locataire.email}`} className="flex items-center gap-1.5 text-xs text-ardoise-gris mt-1.5 hover:text-indigo-principal">
                          <Mail className="w-3 h-3" /> {locataire.email}
                        </a>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {locataire.cni || <span className="text-ardoise-gris/50 italic">Non noté</span>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-2">
                          <BoutonSupprimerLocataire id={locataire.id} />
                        </div>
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
