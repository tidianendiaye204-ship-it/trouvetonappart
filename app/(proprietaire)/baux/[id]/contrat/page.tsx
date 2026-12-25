import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import PrintButton from '../quittance/[paiement_id]/PrintButton'
import DocumentContratBail from '@/components/DocumentContratBail'
import { formatWhatsAppNumber } from '@/lib/whatsapp'

export default async function ContratBailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id: bailId } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: bail } = await supabase
    .from('baux')
    .select(
      `
      *,
      locataires!inner (*),
      biens!inner (
        *,
        profiles!inner (nom, telephone)
      )
    `
    )
    .eq('id', bailId)
    .eq('biens.proprietaire_id', user.id)
    .single()

  if (!bail) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sable-fond p-4">
        <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-red-100 max-w-md w-full">
          <h1 className="text-red-600 font-black text-xl mb-2">Contrat introuvable</h1>
          <p className="text-ardoise-gris mb-6 text-sm">
            Ce contrat de location n&apos;existe pas ou vous n&apos;y avez pas accès.
          </p>
          <Link href="/baux" className="text-indigo-principal font-bold hover:underline">
            Retour à mes contrats
          </Link>
        </div>
      </div>
    )
  }

  const locataire = bail.locataires
  const bien = bail.biens
  const proprietaire = bien.profiles
  const loyerFormate = new Intl.NumberFormat('fr-SN').format(bail.loyer_mensuel)
  const dateDebutFormatee = new Date(bail.date_debut).toLocaleDateString('fr-FR')

  const texteWhatsApp = encodeURIComponent(
    `Bonjour ${locataire.prenom} ${locataire.nom},\n\nCONTRAT DE BAIL D'HABITATION — ${bien.titre}\n\nVotre contrat de location officiel est prêt :\n- Logement : ${bien.titre}\n- Loyer mensuel : ${loyerFormate} FCFA\n- Prise d'effet : ${dateDebutFormatee}\n\nNous pouvons procéder à la lecture et à la signature des deux exemplaires.\nCordialement,\n${proprietaire.nom}`
  )
  const telLocataire = locataire.telephone ? formatWhatsAppNumber(locataire.telephone) : ''
  const waUrl = telLocataire
    ? `https://wa.me/${telLocataire}?text=${texteWhatsApp}`
    : `https://wa.me/?text=${texteWhatsApp}`

  return (
    <div className="min-h-screen bg-sable-fond/50 py-8 px-4 sm:px-6 lg:px-8 print:bg-white print:p-0 print:m-0">
      {/* Barre d'actions masquée à l'impression */}
      <div className="max-w-4xl mx-auto mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
        <Link
          href={`/baux/${bailId}`}
          className="flex items-center gap-2 text-ardoise-gris hover:text-quasi-noir font-bold bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-xs transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Retour au suivi des loyers
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-[#25D366] hover:brightness-105 text-white px-5 py-2.5 rounded-xl font-bold shadow-xs transition-all text-sm"
          >
            <MessageCircle className="w-4 h-4" />
            Prévenir le locataire sur WhatsApp
          </a>
          <PrintButton />
        </div>
      </div>

      <DocumentContratBail
        bailId={bail.id}
        dateDebut={bail.date_debut}
        dateFin={bail.date_fin}
        loyerMensuel={Number(bail.loyer_mensuel)}
        statut={bail.statut}
        proprietaire={proprietaire}
        locataire={locataire}
        bien={bien}
      />
    </div>
  )
}
