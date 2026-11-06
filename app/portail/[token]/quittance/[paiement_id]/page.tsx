import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createAdminClient } from '@/lib/supabase/admin'
import { ArrowLeft } from 'lucide-react'
import PrintButton from './PrintButton'
import DocumentQuittance from '@/components/DocumentQuittance'

const supabaseAdmin = createAdminClient()

export default async function PortailQuittancePage({
  params,
}: {
  params: Promise<{ token: string; paiement_id: string }>
}) {
  const { token, paiement_id: paiementId } = await params

  // 1. Récupérer le locataire via le token
  const { data: locataire } = await supabaseAdmin
    .from('locataires')
    .select('id, prenom, nom, telephone, email, cni')
    .eq('access_token', token)
    .single()

  if (!locataire) {
    notFound()
  }

  // 2. Récupérer le paiement avec ses relations
  const { data: paiement } = await supabaseAdmin
    .from('paiements')
    .select(
      `
      *,
      baux!inner (
        *,
        biens!inner (
          *,
          profiles!inner (nom, telephone)
        )
      )
    `
    )
    .eq('id', paiementId)
    .eq('baux.locataire_id', locataire.id)
    .single()

  if (!paiement) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sable-fond p-4">
        <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-red-100 max-w-md w-full">
          <h1 className="text-red-500 font-bold text-xl mb-2">Document introuvable</h1>
          <p className="text-ardoise-gris mb-6">
            Ce reçu n&apos;existe pas ou vous n&apos;y avez pas accès.
          </p>
          <Link href={`/portail/${token}`} className="text-indigo-principal font-bold hover:underline">
            Retour à mon espace locataire
          </Link>
        </div>
      </div>
    )
  }

  if (paiement.statut !== 'paye') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-sable-fond p-4">
        <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-safran-accent/20 max-w-md w-full">
          <h1 className="text-safran-accent font-black text-2xl mb-2">Paiement en attente</h1>
          <p className="text-ardoise-gris mb-6">
            Le reçu officiel ne peut être téléchargé que lorsque votre loyer est marqué comme{' '}
            <strong>Payé</strong> par votre propriétaire.
          </p>
          <Link
            href={`/portail/${token}`}
            className="bg-safran-accent/10 text-safran-accent px-6 py-3 rounded-xl font-bold inline-block hover:bg-safran-accent hover:text-white transition-colors"
          >
            Retour à mon espace locataire
          </Link>
        </div>
      </div>
    )
  }

  const bail = paiement.baux
  const bien = Array.isArray(bail.biens) ? bail.biens[0] : bail.biens
  const proprietaire = Array.isArray(bien.profiles) ? bien.profiles[0] : bien.profiles

  return (
    <div className="min-h-screen bg-sable-fond/50 py-8 px-4 sm:px-6 lg:px-8 print:bg-white print:p-0 print:m-0">
      {/* Barre d'outils (Masquée à l'impression) */}
      <div className="max-w-4xl mx-auto mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
        <Link
          href={`/portail/${token}`}
          className="flex items-center gap-2 text-ardoise-gris hover:text-quasi-noir font-bold bg-white px-4 py-2.5 rounded-xl border border-ardoise-gris/15 shadow-sm transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Retour à mon espace locataire
        </Link>
        <PrintButton />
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
