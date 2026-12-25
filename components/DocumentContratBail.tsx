import { Building2, FileText, Home, ShieldCheck, User } from 'lucide-react'
import { numberToWords } from '@/lib/numberToWords'
import { parseDescriptionWithCriteres } from '@/lib/utils/criteresSenegal'

export type DocumentContratBailProps = {
  bailId: string
  dateDebut: string
  dateFin?: string | null
  loyerMensuel: number
  statut: string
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
    type?: string | null
    superficie?: number | null
    nb_chambres?: number | null
    adresse?: string | null
    quartier?: string | null
    ville?: string | null
    description?: string | null
  }
}

export default function DocumentContratBail({
  bailId,
  dateDebut,
  dateFin,
  loyerMensuel,
  proprietaire,
  locataire,
  bien,
}: DocumentContratBailProps) {
  const { criteres } = parseDescriptionWithCriteres(bien.description)
  const dateDebutStr = new Date(dateDebut).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
  const dateFinStr = dateFin
    ? new Date(dateFin).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : 'Durée indéterminée (renouvelable par tacite reconduction)'

  const dateEmission = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })

  const loyerFormate = new Intl.NumberFormat('fr-SN').format(loyerMensuel)
  const loyerEnLettres = numberToWords(Math.round(Number(loyerMensuel)))
  const numeroContrat = `BAIL-${new Date(dateDebut).getFullYear()}-${bailId.slice(0, 6).toUpperCase()}`
  const localisationComplete =
    [bien.adresse, bien.quartier, bien.ville].filter(Boolean).join(', ') || 'Sénégal'

  return (
    <div className="max-w-4xl mx-auto bg-white border border-slate-300/80 rounded-3xl shadow-xl overflow-hidden print:shadow-none print:border print:border-gray-300 print:rounded-none">
      {/* Liséré tricolore République du Sénégal */}
      <div className="h-2.5 w-full flex">
        <div className="flex-1 bg-[#00853F]" />
        <div className="flex-1 bg-[#FDEF42]" />
        <div className="flex-1 bg-[#E31B23]" />
      </div>

      <div className="p-6 sm:p-12 print:p-8 space-y-7 text-quasi-noir">
        {/* EN-TÊTE OFFICIEL */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b-2 border-slate-200">
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-ardoise-gris">
              République du Sénégal • Contrat de Location à Usage d&apos;Habitation
            </p>
            <h1 className="font-display font-black text-2xl sm:text-4xl text-quasi-noir uppercase tracking-tight mt-1">
              Contrat de Bail d&apos;Habitation
            </h1>
            <p className="text-sm font-bold text-indigo-principal mt-1">
              Référence du contrat : {numeroContrat}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 bg-indigo-principal/10 text-indigo-principal border border-indigo-principal/25 px-4 py-2 rounded-2xl font-black text-xs uppercase tracking-wide">
            <FileText className="w-4 h-4" />
            Exemplaire Officiel
          </div>
        </div>

        {/* PRÉAMBULE : ENTRE LES SOUSSIGNÉS */}
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-ardoise-gris mb-3">
            Entre les soussignés :
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-sable-fond/80 p-5 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-indigo-principal mb-2">
                <Building2 className="w-4 h-4" />
                Le Bailleur (Propriétaire)
              </div>
              <p className="font-display font-black text-lg text-quasi-noir">
                {proprietaire.nom}
              </p>
              <p className="text-sm text-quasi-noir mt-1.5">
                <span className="text-ardoise-gris">Téléphone :</span>{' '}
                <strong>{proprietaire.telephone || 'Non renseigné'}</strong>
              </p>
              <p className="text-xs text-ardoise-gris mt-2">
                Ci-après dénommé « Le Bailleur », d&apos;une part,
              </p>
            </div>

            <div className="bg-sable-fond/80 p-5 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-indigo-principal mb-2">
                <User className="w-4 h-4" />
                Le Preneur (Locataire)
              </div>
              <p className="font-display font-black text-lg text-quasi-noir">
                {locataire.prenom} {locataire.nom}
              </p>
              <p className="text-sm text-quasi-noir mt-1.5">
                <span className="text-ardoise-gris">Téléphone :</span>{' '}
                <strong>{locataire.telephone || 'Non renseigné'}</strong>
              </p>
              <p className="text-xs text-quasi-noir mt-1">
                <span className="text-ardoise-gris">N° CNI / Passeport :</span>{' '}
                <strong>{locataire.cni || 'À compléter : _______________________'}</strong>
              </p>
              <p className="text-xs text-ardoise-gris mt-2">
                Ci-après dénommé « Le Preneur », d&apos;autre part.
              </p>
            </div>
          </div>
        </div>

        {/* ARTICLE 1 : DÉSIGNATION DU BIEN */}
        <div className="space-y-2">
          <h2 className="font-display font-black text-base uppercase tracking-wide text-indigo-principal">
            Article 1 — Objet et désignation des lieux loués
          </h2>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-principal flex items-center justify-center shrink-0 mt-0.5">
              <Home className="w-5 h-5" />
            </div>
            <div className="space-y-1 text-sm leading-relaxed">
              <p>
                Le Bailleur donne en location à usage exclusif d&apos;habitation au Preneur, qui accepte, le logement désigné ci-après :
              </p>
              <p className="font-bold text-base text-quasi-noir">{bien.titre}</p>
              <p className="text-ardoise-gris">
                <strong>Situation géographique :</strong> {localisationComplete}
              </p>
              <p className="text-ardoise-gris">
                <strong>Consistance :</strong>{' '}
                {[
                  bien.type ? `Type : ${bien.type}` : null,
                  bien.nb_chambres ? `${bien.nb_chambres} chambre(s)` : null,
                  bien.superficie ? `Surface : ${bien.superficie} m²` : null,
                  criteres.woyofal ? 'Compteur Woyofal individuel' : null,
                  criteres.eauCourante ? "Eau courante Sen'Eau" : null,
                ]
                  .filter(Boolean)
                  .join(' • ') || 'Logement à usage d’habitation en bon état locatif.'}
              </p>
            </div>
          </div>
        </div>

        {/* ARTICLE 2 : DURÉE DU BAIL */}
        <div className="space-y-1.5 text-sm leading-relaxed">
          <h2 className="font-display font-black text-base uppercase tracking-wide text-indigo-principal">
            Article 2 — Durée et prise d&apos;effet
          </h2>
          <p>
            Le présent contrat de location prend effet à compter du <strong>{dateDebutStr}</strong>.
            {' '}Terme convenu : <strong>{dateFinStr}</strong>. Conformément à la réglementation en vigueur au Sénégal (COCC), toute résiliation anticipée devra faire l&apos;objet d&apos;un préavis écrit dans les délais légaux.
          </p>
        </div>

        {/* ARTICLE 3 : LOYER MENSUEL & MODALITÉS */}
        <div className="space-y-2 text-sm leading-relaxed">
          <h2 className="font-display font-black text-base uppercase tracking-wide text-indigo-principal">
            Article 3 — Montant du loyer et modalités de règlement
          </h2>
          <div className="bg-indigo-principal/5 border border-indigo-principal/20 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-principal">
                Loyer mensuel convenu
              </p>
              <p className="text-xs text-quasi-noir mt-1">
                Payable mensuellement et d&apos;avance au plus tard le <strong>05 de chaque mois</strong> contre délivrance d&apos;une quittance officielle.
              </p>
            </div>
            <div className="sm:text-right shrink-0">
              <p className="font-display text-2xl sm:text-3xl font-black text-indigo-principal">
                {loyerFormate} FCFA
              </p>
              <p className="text-xs font-bold text-quasi-noir capitalize">
                ({loyerEnLettres} francs CFA)
              </p>
            </div>
          </div>
          {criteres.cautionMois ? (
            <p className="text-xs text-ardoise-gris">
              <strong>Dépôt de garantie (Caution) :</strong> {criteres.cautionMois} mois de loyer ({new Intl.NumberFormat('fr-SN').format(loyerMensuel * criteres.cautionMois)} FCFA), restituable en fin de bail après déduction éventuelle des réparations locatives et factures impayées (Senelec / Woyofal / Sen&apos;Eau).
            </p>
          ) : (
            <p className="text-xs text-ardoise-gris">
              <strong>Dépôt de garantie (Caution) :</strong> Restituable en fin de bail après remise des clés, état des lieux de sortie contradictoire et présentation du quitus des consommations d&apos;eau et d&apos;électricité.
            </p>
          )}
        </div>

        {/* ARTICLE 4 : OBLIGATIONS DES PARTIES */}
        <div className="space-y-1.5 text-sm leading-relaxed">
          <h2 className="font-display font-black text-base uppercase tracking-wide text-indigo-principal">
            Article 4 — Obligations réciproques des parties
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-quasi-noir/90">
            <li>
              <strong>Le Bailleur</strong> s&apos;engage à délivrer au Preneur un logement en bon état d&apos;usage, à lui assurer une jouissance paisible des lieux et à lui remettre gratuitement un reçu (quittance) à chaque paiement de loyer.
            </li>
            <li>
              <strong>Le Preneur</strong> s&apos;engage à payer le loyer aux échéances convenues, à user paisiblement des locaux suivant leur destination d&apos;habitation, à régler ses consommations personnelles (Woyofal / Senelec, Sen&apos;Eau) et à ne pas sous-louer sans accord écrit du Bailleur.
            </li>
            <li>
              Toute transformation majeure des lieux loués est soumise à l&apos;autorisation écrite préalable du Bailleur.
            </li>
          </ul>
        </div>

        {/* DATE, LIEU ET DOUBLE SIGNATURE */}
        <div className="pt-6 border-t-2 border-slate-200 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-ardoise-gris">
            <p className="font-semibold text-quasi-noir">
              Fait en deux (2) exemplaires originaux à <strong>{bien.ville || 'Dakar'}</strong>, le <strong>{dateEmission}</strong>.
            </p>
            <p className="inline-flex items-center gap-1.5 text-emeraude font-bold">
              <ShieldCheck className="w-4 h-4" />
              Généré sur TrouveTonAppart Sénégal
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="border border-dashed border-slate-300 rounded-2xl p-5 min-h-36 flex flex-col justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-quasi-noir">
                  Signature du Bailleur (Propriétaire)
                </p>
                <p className="text-[11px] text-ardoise-gris mt-0.5">
                  Précédée de la mention « Lu et approuvé »
                </p>
              </div>
              <p className="text-sm font-bold text-quasi-noir pt-10">{proprietaire.nom}</p>
            </div>

            <div className="border border-dashed border-slate-300 rounded-2xl p-5 min-h-36 flex flex-col justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-quasi-noir">
                  Signature du Preneur (Locataire)
                </p>
                <p className="text-[11px] text-ardoise-gris mt-0.5">
                  Précédée de la mention « Lu et approuvé »
                </p>
              </div>
              <p className="text-sm font-bold text-quasi-noir pt-10">
                {locataire.prenom} {locataire.nom}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
