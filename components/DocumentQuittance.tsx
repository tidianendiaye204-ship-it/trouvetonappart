import { Building2, CheckCircle2, Home, User, Calendar, ShieldCheck } from 'lucide-react'
import { numberToWords } from '@/lib/numberToWords'

export type DocumentQuittanceProps = {
  paiementId: string
  mois: number
  annee: number
  montantPaye: number
  loyerMensuel: number
  datePaiement?: string | null
  proprietaire: {
    nom: string
    telephone?: string | null
  }
  locataire: {
    prenom: string
    nom: string
    telephone?: string | null
    email?: string | null
    cni?: string | null
  }
  bien: {
    titre: string
    adresse?: string | null
    quartier?: string | null
    ville?: string | null
  }
}

export default function DocumentQuittance({
  paiementId,
  mois,
  annee,
  montantPaye,
  loyerMensuel,
  datePaiement,
  proprietaire,
  locataire,
  bien,
}: DocumentQuittanceProps) {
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
  const nomMois = moisNoms[mois - 1] || 'Mois'
  const periode = `${nomMois} ${annee}`

  // Calcul du premier et dernier jour du mois
  const dernierJour = new Date(annee, mois, 0).getDate()
  const periodeComplete = `du 01/${String(mois).padStart(2, '0')}/${annee} au ${dernierJour}/${String(mois).padStart(2, '0')}/${annee}`

  const datePaiementFormatee = datePaiement
    ? new Date(datePaiement).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })

  const dateEmission = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })

  const montantFormate = new Intl.NumberFormat('fr-SN').format(montantPaye)
  const loyerBaseFormate = new Intl.NumberFormat('fr-SN').format(loyerMensuel)
  const montantEnLettres = numberToWords(Math.round(Number(montantPaye)))
  const numeroQuittance = `QUIT-${annee}${String(mois).padStart(2, '0')}-${paiementId.slice(0, 6).toUpperCase()}`

  return (
    <div className="max-w-4xl mx-auto bg-white border border-ardoise-gris/25 rounded-3xl shadow-xl overflow-hidden print:shadow-none print:border print:border-gray-300 print:rounded-none">
      {/* Liséré aux couleurs du Sénégal */}
      <div className="h-2.5 w-full flex">
        <div className="flex-1 bg-[#00853F]" />
        <div className="flex-1 bg-[#FDEF42]" />
        <div className="flex-1 bg-[#E31B23]" />
      </div>

      <div className="p-6 sm:p-12 print:p-8 space-y-8">
        {/* EN-TÊTE OFFICIEL */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b-2 border-ardoise-gris/15">
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-ardoise-gris">
              République du Sénégal • Gestion Locative
            </p>
            <h1 className="font-display font-black text-2xl sm:text-4xl text-quasi-noir uppercase tracking-tight mt-1">
              Reçu / Quittance de Loyer
            </h1>
            <p className="text-sm font-bold text-indigo-principal mt-1">
              Référence : {numeroQuittance}
            </p>
          </div>

          {/* Grand Badge PAYÉ */}
          <div className="flex flex-col items-start sm:items-end gap-1.5">
            <div className="inline-flex items-center gap-2 bg-emeraude/15 text-emeraude border-2 border-emeraude/40 px-4 py-2 rounded-2xl font-black text-base uppercase tracking-wide">
              <CheckCircle2 className="w-5 h-5" />
              Loyer Payé
            </div>
            <span className="text-xs text-ardoise-gris font-medium">
              Émis le {dateEmission}
            </span>
          </div>
        </div>

        {/* BANDEAU MOIS & MONTANT PRINCIPAL */}
        <div className="bg-indigo-principal/5 border-2 border-indigo-principal/20 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-principal mb-1 flex items-center gap-1.5">
              <Calendar className="w-4 h-4" /> Mois payé
            </p>
            <p className="font-display text-2xl sm:text-3xl font-black text-quasi-noir capitalize">
              {periode}
            </p>
            <p className="text-xs text-ardoise-gris font-medium mt-0.5">
              Période couverte : {periodeComplete}
            </p>
          </div>

          <div className="sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-indigo-principal/15">
            <p className="text-xs font-bold uppercase tracking-wider text-ardoise-gris mb-1">
              Montant total reçu
            </p>
            <p className="font-display text-3xl sm:text-4xl font-black text-emeraude">
              {montantFormate} <span className="text-xl">FCFA</span>
            </p>
            <p className="text-xs font-bold text-quasi-noir mt-0.5 capitalize">
              ({montantEnLettres} francs CFA)
            </p>
          </div>
        </div>

        {/* LES 2 PARTIES : PROPRIÉTAIRE & LOCATAIRE */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Bailleur / Propriétaire */}
          <div className="bg-sable-fond/60 p-5 rounded-2xl border border-ardoise-gris/15">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-ardoise-gris mb-3">
              <Building2 className="w-4 h-4 text-indigo-principal" />
              1. Le Propriétaire (Bailleur)
            </div>
            <p className="font-display font-black text-lg text-quasi-noir">
              {proprietaire.nom}
            </p>
            <p className="text-sm text-quasi-noir mt-1">
              <span className="text-ardoise-gris">Téléphone :</span>{' '}
              <strong>{proprietaire.telephone || 'Non renseigné'}</strong>
            </p>
          </div>

          {/* Locataire */}
          <div className="bg-sable-fond/60 p-5 rounded-2xl border border-ardoise-gris/15">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-ardoise-gris mb-3">
              <User className="w-4 h-4 text-indigo-principal" />
              2. Le Locataire (Preneur)
            </div>
            <p className="font-display font-black text-lg text-indigo-principal">
              {locataire.prenom} {locataire.nom}
            </p>
            {locataire.telephone && (
              <p className="text-sm text-quasi-noir mt-1">
                <span className="text-ardoise-gris">Téléphone :</span>{' '}
                <strong>{locataire.telephone}</strong>
              </p>
            )}
            {locataire.cni && (
              <p className="text-xs text-ardoise-gris mt-1">
                CNI / Pièce : {locataire.cni}
              </p>
            )}
          </div>
        </div>

        {/* LOGEMENT CONCERNÉ */}
        <div className="bg-white p-5 rounded-2xl border border-ardoise-gris/20 flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-principal/10 text-indigo-principal flex items-center justify-center shrink-0 mt-0.5">
            <Home className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-ardoise-gris">
              3. Logement loué
            </p>
            <p className="font-bold text-base text-quasi-noir mt-0.5">{bien.titre}</p>
            <p className="text-sm text-ardoise-gris">
              {[bien.adresse, bien.quartier, bien.ville].filter(Boolean).join(', ')}
            </p>
          </div>
        </div>

        {/* ATTESTATION & TABLEAU DU PAIEMENT */}
        <div className="space-y-4">
          <p className="text-sm sm:text-base text-quasi-noir leading-relaxed bg-sable-fond/40 p-4 rounded-xl border border-ardoise-gris/10">
            Je soussigné(e) <strong>{proprietaire.nom}</strong>, propriétaire du logement désigné ci-dessus, déclare avoir reçu de{' '}
            <strong>
              {locataire.prenom} {locataire.nom}
            </strong>{' '}
            la somme de <strong>{montantFormate} FCFA</strong> (
            <em className="capitalize">{montantEnLettres} francs CFA</em>) en paiement du loyer du mois de{' '}
            <strong>{periode}</strong>, et lui en donne quittance, sous réserve de tous mes droits.
          </p>

          <div className="border border-ardoise-gris/20 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-sable-fond text-quasi-noir text-xs uppercase tracking-wider">
                  <th className="p-3.5 font-bold border-b border-ardoise-gris/20">Détail du règlement</th>
                  <th className="p-3.5 font-bold border-b border-ardoise-gris/20 text-right">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ardoise-gris/10">
                <tr>
                  <td className="p-3.5 text-quasi-noir font-medium">
                    Loyer mensuel — {periode}
                  </td>
                  <td className="p-3.5 text-right font-bold text-quasi-noir">
                    {loyerBaseFormate} FCFA
                  </td>
                </tr>
                {montantPaye > loyerMensuel && (
                  <tr>
                    <td className="p-3.5 text-quasi-noir">Charges / Régularisation</td>
                    <td className="p-3.5 text-right font-medium text-quasi-noir">
                      {new Intl.NumberFormat('fr-SN').format(montantPaye - loyerMensuel)} FCFA
                    </td>
                  </tr>
                )}
                <tr className="bg-emeraude/10">
                  <td className="p-3.5 font-black text-emeraude">TOTAL PAYÉ PAR LE LOCATAIRE</td>
                  <td className="p-3.5 text-right font-black text-emeraude text-lg">
                    {montantFormate} FCFA
                  </td>
                </tr>
                <tr className="bg-sable-fond/60">
                  <td className="p-3 text-xs font-bold text-ardoise-gris">
                    Reste à payer pour le mois de {periode}
                  </td>
                  <td className="p-3 text-right text-xs font-black text-quasi-noir">
                    0 FCFA (Soldé)
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="bg-sable-fond px-4 py-3 text-xs text-quasi-noir border-t border-ardoise-gris/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>
                Arrêté le présent reçu à la somme de :{' '}
                <strong className="capitalize">{montantEnLettres} francs CFA</strong>
              </span>
              <span>
                Date de règlement : <strong>{datePaiementFormatee}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* CACHET OFFICIEL & SIGNATURE */}
        <div className="pt-6 border-t-2 border-ardoise-gris/15 flex flex-col sm:flex-row justify-between items-center sm:items-end gap-8">
          <div className="text-xs text-ardoise-gris max-w-sm space-y-1.5 text-center sm:text-left">
            <p className="font-bold text-quasi-noir flex items-center justify-center sm:justify-start gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emeraude" />
              Quittance officielle vérifiée
            </p>
            <p>
              Ce reçu atteste que le locataire est à jour du paiement de son loyer pour la période indiquée. Conservez ce document comme preuve de paiement.
            </p>
            <p className="text-[11px] text-ardoise-gris/80">
              Document N° {numeroQuittance} • TrouveTonAppart Sénégal
            </p>
          </div>

          {/* Tampon visuel + Signature du Propriétaire */}
          <div className="text-center relative px-4">
            <p className="text-xs text-ardoise-gris mb-3">
              Fait à {bien.ville || 'Dakar'}, le {dateEmission}
            </p>

            {/* Cachet / Tampon PAYÉ */}
            <div className="relative inline-flex flex-col items-center justify-center border-2 border-emeraude/70 text-emeraude rounded-2xl px-6 py-3 transform -rotate-3 bg-emeraude/5">
              <span className="text-[10px] font-black uppercase tracking-widest">
                QUITTANCE ACQUITTÉE
              </span>
              <span className="font-display text-lg font-black uppercase tracking-tight">
                {proprietaire.nom}
              </span>
              <span className="text-[10px] font-bold">
                PAYÉ LE {datePaiementFormatee.toUpperCase()}
              </span>
            </div>

            <p className="font-bold text-xs text-quasi-noir mt-2">
              Signature & Cachet du Propriétaire
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

