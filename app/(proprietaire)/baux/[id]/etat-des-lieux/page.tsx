import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import PrintButton from '../quittance/[paiement_id]/PrintButton'
import DocumentEtatDesLieux from '@/components/DocumentEtatDesLieux'
import { formatWhatsAppNumber } from '@/lib/whatsapp'

export default async function EtatDesLieuxPage({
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
        <div className="text-center p-8 bg-white rounded-2xl shadow-xs border border-red-100 max-w-md w-full">
          <h1 className="text-red-600 font-black text-xl mb-2">Contrat introuvable</h1>
          <Link href="/baux" className="text-indigo-principal font-bold hover:underline text-sm">
            Retour à mes contrats
          </Link>
        </div>
      </div>
    )
  }

  const locataire = bail.locataires
  const bien = bail.biens
  const proprietaire = bien.profiles

  const texteWhatsApp = encodeURIComponent(
    `Bonjour ${locataire.prenom} ${locataire.nom},\n\nLa fiche officielle d'État des Lieux (relevé compteur Woyofal, eau Sen'Eau et clés) pour "${bien.titre}" est prête pour signature.\n\nCordialement,\n${proprietaire.nom}`
  )
  const telLocataire = locataire.telephone ? formatWhatsAppNumber(locataire.telephone) : ''
  const waUrl = telLocataire
    ? `https://wa.me/${telLocataire}?text=${texteWhatsApp}`
    : `https://wa.me/?text=${texteWhatsApp}`

  return (
    <div className="min-h-screen bg-sable-fond/50 py-8 px-4 sm:px-6 lg:px-8 print:bg-white print:p-0 print:m-0">
      <div className="max-w-4xl mx-auto mb-5 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
        <Link
          href={`/baux/${bailId}`}
          className="flex items-center gap-2 text-ardoise-gris hover:text-quasi-noir font-bold bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au contrat
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-[#25D366] hover:brightness-105 text-white px-4 py-2.5 rounded-xl font-bold shadow-2xs transition-all text-xs sm:text-sm"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp locataire
          </a>
          <PrintButton />
        </div>
      </div>

      <DocumentEtatDesLieux
        bailId={bail.id}
        dateDebut={bail.date_debut}
        proprietaire={proprietaire}
        locataire={locataire}
        bien={bien}
      />
    </div>
  )
}
