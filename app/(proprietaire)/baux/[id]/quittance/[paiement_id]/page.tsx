import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import PrintButton from './PrintButton'
import { numberToWords } from '@/lib/numberToWords'
import { formatWhatsAppNumber } from '@/lib/whatsapp'
import DocumentQuittance from '@/components/DocumentQuittance'

export default async function QuittancePage({
  params,
}: {
  params: Promise<{ id: string; paiement_id: string }>
}) {
  const { id: bailId, paiement_id: paiementId } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: paiement } = await supabase
    .from('paiements')
    .select(
      `
      *,
      baux!inner (
        *,
        locataires!inner (*),
        biens!inner (
          *,
          profiles!inner (nom, telephone)
        )
      )
    `
    )
    .eq('id', paiementId)
    .eq('bail_id', bailId)
    .eq('baux.biens.proprietaire_id', user.id)
    .single()

  if (!paiement) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sable-fond p-4">
        <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-red-100 max-w-md w-full">
          <h1 className="text-red-500 font-bold text-xl mb-2">Reçu introuvable</h1>
          <p className="text-ardoise-gris mb-6">
            Ce reçu (quittance) n&apos;existe pas ou vous n&apos;y avez pas accès.
          </p>
          <Link href={`/baux/${bailId}`} className="text-indigo-principal font-bold hover:underline">
            Retour au contrat
          </Link>
        </div>
      </div>
    )
  }

  if (paiement.statut !== 'paye') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-sable-fond p-4">
        <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-safran-accent/20 max-w-md w-full">
          <h1 className="text-safran-accent font-black text-2xl mb-2">
            Loyer non encore marqué comme payé
          </h1>
          <p className="text-ardoise-gris mb-6">
            Le reçu de loyer (quittance) ne peut être émis que lorsque le loyer est marqué comme{' '}
            <strong>Payé</strong>.
          </p>
          <Link
            href={`/baux/${bailId}`}
            className="bg-indigo-principal text-white px-6 py-3 rounded-xl font-bold inline-block hover:bg-indigo-600 transition-colors"
          >
            Retour au contrat
          </Link>
        </div>
      </div>
    )
  }

  const bail = paiement.baux
  const locataire = bail.locataires
  const bien = bail.biens
  const proprietaire = bien.profiles

  const moisNoms = [
    'Janvier',
    'Février',
    'Mars',
    'Avril',
    'Mai',
    'Juin',
    'Juillet',
    'Août',
    'Septembre',
    'Octobre',
    'Novembre',
    'Décembre',
  ]
  const periode = `${moisNoms[paiement.mois - 1]} ${paiement.annee}`
  const datePaiement = paiement.date_paiement
    ? new Date(paiement.date_paiement).toLocaleDateString('fr-FR')
    : new Date().toLocaleDateString('fr-FR')
  const montantFormate = new Intl.NumberFormat('fr-SN').format(paiement.montant)
  const montantEnLettres = numberToWords(Math.round(Number(paiement.montant)))

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const lienReçuLocataire = locataire.access_token
    ? `\n\n📄 Téléchargez votre reçu officiel ici : ${siteUrl}/portail/${locataire.access_token}/quittance/${paiement.id}`
    : ''

  const texteWhatsApp = encodeURIComponent(
    `Bonjour ${locataire.prenom} ${locataire.nom},\n\n✅ *REÇU OFFICIEL DE LOYER — ${periode.toUpperCase()}*\n\nJe confirme avoir bien reçu votre loyer de *${montantFormate} FCFA* (${montantEnLettres} francs CFA) pour le logement "${bien.titre}" le ${datePaiement}.${lienReçuLocataire}\n\nMerci pour votre ponctualité !\n${proprietaire.nom}`
  )
  const telLocataire = locataire.telephone ? formatWhatsAppNumber(locataire.telephone) : ''
  const waUrl = telLocataire
    ? `https://wa.me/${telLocataire}?text=${texteWhatsApp}`
    : `https://wa.me/?text=${texteWhatsApp}`

  return (
    <div className="min-h-screen bg-sable-fond/50 py-8 px-4 sm:px-6 lg:px-8 print:bg-white print:p-0 print:m-0">
      {/* Barre d'outils (Masquée à l'impression) */}
      <div className="max-w-4xl mx-auto mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
        <Link
          href={`/baux/${bailId}`}
          className="flex items-center gap-2 text-ardoise-gris hover:text-quasi-noir font-bold bg-white px-4 py-2.5 rounded-xl border border-ardoise-gris/15 shadow-sm transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Retour au contrat
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-[#25D366] hover:brightness-105 text-white px-5 py-2.5 rounded-xl font-bold shadow-sm transition-all"
          >
            <MessageCircle className="w-5 h-5" />
            Envoyer ce reçu sur WhatsApp
          </a>
          <PrintButton />
        </div>
      </div>

      {/* Document Officiel de Quittance */}
      <DocumentQuittance
        paiementId={paiement.id}
        mois={paiement.mois}
        annee={paiement.annee}
        montantPaye={Number(paiement.montant)}
        loyerMensuel={Number(bail.loyer_mensuel)}
        datePaiement={paiement.date_paiement}
        proprietaire={proprietaire}
        locataire={locataire}
        bien={bien}
      />
    </div>
  )
}
