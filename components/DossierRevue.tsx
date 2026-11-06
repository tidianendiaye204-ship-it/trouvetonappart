'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { FileCheck, FileText, CheckCircle2, AlertCircle, Eye, Link2, User, Briefcase, DollarSign, Shield } from 'lucide-react'

export default function DossierRevue({ demande, onStatutChange }: { demande: any, onStatutChange: (s: string) => void }) {
  const [docs, setDocs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function loadDocs() {
      const { data } = await supabase
        .from('dossiers_documents')
        .select('*')
        .eq('demande_id', demande.id)
      setDocs(data || [])
      setLoading(false)
    }
    loadDocs()
  }, [demande.id])

  const handleCopyLink = () => {
    const url = `${window.location.origin}/candidature/${demande.dossier_token}`
    navigator.clipboard.writeText(url)
    alert("Lien copié ! Vous pouvez l'envoyer au client.")
  }

  const handleWhatsAppLink = () => {
    const url = `${window.location.origin}/candidature/${demande.dossier_token}`
    const text = encodeURIComponent(`Bonjour ${demande.nom_demandeur},\nMerci d'envoyer vos papiers (pièce d'identité, profession...) via ce lien sécurisé :\n\n${url}`)
    window.open(`https://wa.me/?text=${text}`, '_blank')
  }

  const updateDocStatut = async (docId: string, statut: string) => {
    await supabase.from('dossiers_documents').update({ statut_validation: statut }).eq('id', docId)
    setDocs(docs.map(d => d.id === docId ? { ...d, statut_validation: statut } : d))
  }

  const validerDossier = async (finalStatut: string) => {
    await supabase.from('contacts_demandes').update({ dossier_statut: finalStatut }).eq('id', demande.id)
    onStatutChange(finalStatut)
  }

  const getPublicUrl = async (path: string) => {
    const { data } = await supabase.storage.from('dossiers-prives').createSignedUrl(path, 60)
    if (data?.signedUrl) window.open(data.signedUrl, '_blank')
  }

  return (
    <div className="bg-white border border-ardoise-gris/20 rounded-2xl p-5 shadow-sm space-y-4">
      <div className="flex justify-between items-center border-b border-ardoise-gris/10 pb-2">
        <h3 className="font-bold text-quasi-noir text-sm uppercase tracking-wider flex items-center gap-2">
          <FileCheck className="w-4 h-4 text-indigo-principal" /> Papiers & Infos du Client
        </h3>
        <div className="flex gap-3">
          <button onClick={handleCopyLink} className="text-xs font-bold text-indigo-principal hover:underline flex items-center gap-1 cursor-pointer"><Link2 className="w-3 h-3" /> Copier lien</button>
          <button onClick={handleWhatsAppLink} className="text-xs font-bold text-green-600 hover:underline flex items-center gap-1 cursor-pointer">Envoyer par WhatsApp</button>
        </div>
      </div>

      {/* PROFIL CANDIDAT */}
      <div className="bg-sable-fond rounded-xl p-4 border border-ardoise-gris/10 text-sm space-y-2.5">
        <div className="flex items-center gap-2 text-quasi-noir">
          <Briefcase className="w-4 h-4 text-ardoise-gris" /> 
          <span className="font-bold">Métier / Activité :</span> {demande.profession || <span className="text-ardoise-gris italic">Non précisé</span>}
        </div>
        <div className="flex items-center gap-2 text-quasi-noir">
          <DollarSign className="w-4 h-4 text-ardoise-gris" /> 
          <span className="font-bold">Revenu par mois :</span> {demande.revenu_mensuel ? `${demande.revenu_mensuel.toLocaleString('fr-FR')} FCFA` : <span className="text-ardoise-gris italic">Non précisé</span>}
        </div>
        <div className="flex items-center gap-2 text-quasi-noir">
          <Shield className="w-4 h-4 text-ardoise-gris" /> 
          <span className="font-bold">Garant :</span> <span className="capitalize">{demande.type_garant || 'Non précisé'}</span>
        </div>
        <div className="flex items-center gap-2 text-quasi-noir">
          <FileText className="w-4 h-4 text-ardoise-gris" /> 
          <span className="font-bold">Pièce d&apos;identité :</span> <span className="uppercase">{demande.type_piece?.replace('_', ' ') || 'Non précisée'}</span>
        </div>
        <div className="flex items-center gap-2 text-quasi-noir">
          <User className="w-4 h-4 text-ardoise-gris" /> 
          <span className="font-bold">Email :</span> {demande.email_demandeur || <span className="text-ardoise-gris italic">Non précisé</span>}
        </div>
      </div>

      <div className="border-t border-ardoise-gris/10 pt-4">
        <h4 className="font-bold text-sm text-quasi-noir mb-3">Documents envoyés (CNI, fiche...)</h4>
      
        {loading ? (
          <p className="text-sm text-ardoise-gris">Chargement des documents...</p>
        ) : docs.length === 0 ? (
          <div className="text-center py-4 bg-sable-fond rounded-xl border border-dashed border-ardoise-gris/20">
            <p className="text-sm text-ardoise-gris mb-2">Aucun document envoyé pour l&apos;instant.</p>
            <button onClick={handleWhatsAppLink} className="text-xs font-bold text-indigo-principal hover:underline cursor-pointer">
              Demander ses papiers sur WhatsApp
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {docs.map(doc => (
              <div key={doc.id} className="flex items-center justify-between bg-sable-fond p-2.5 rounded-xl text-sm border border-ardoise-gris/10">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-ardoise-gris" />
                  <span className="font-bold uppercase text-xs">{doc.type_document.replace('_', ' ')}</span>
                </div>
                <div className="flex items-center gap-2">
                  {doc.statut_validation === 'valide' && <div title="Validé"><CheckCircle2 className="w-4 h-4 text-green-600" /></div>}
                  {doc.statut_validation === 'rejete' && <div title="Refusé"><AlertCircle className="w-4 h-4 text-red-600" /></div>}
                  
                  <button onClick={() => getPublicUrl(doc.file_path)} className="px-2 py-1 bg-white rounded border border-ardoise-gris/20 text-xs font-bold text-indigo-principal flex items-center gap-1 cursor-pointer" title="Ouvrir le document">
                    <Eye className="w-3.5 h-3.5" /> Voir
                  </button>
                  <div className="flex bg-white rounded border border-ardoise-gris/20 overflow-hidden">
                    <button onClick={() => updateDocStatut(doc.id, 'valide')} className="px-2 py-1 text-xs font-bold hover:bg-green-50 text-green-700 cursor-pointer">Valider</button>
                    <button onClick={() => updateDocStatut(doc.id, 'rejete')} className="px-2 py-1 text-xs font-bold border-l border-ardoise-gris/20 hover:bg-red-50 text-red-700 cursor-pointer">Refuser</button>
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-3 flex gap-2">
              <button onClick={() => validerDossier('valide')} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-bold text-xs shadow-sm cursor-pointer">
                ✅ Accepter le client
              </button>
              <button onClick={() => validerDossier('refuse')} className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-xl font-bold text-xs shadow-sm cursor-pointer">
                ❌ Refuser
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
