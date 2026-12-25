import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import FormulaireBien from '@/components/FormulaireBien'

export default async function EditBienPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, statut_compte')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'admin' && profile?.statut_compte === 'actif'

  let dbClient = supabase
  if (isAdmin && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      dbClient = createAdminClient()
    } catch {
      dbClient = supabase
    }
  }

  const { data: bien, error } = await dbClient
    .from('biens')
    .select(`
      *,
      biens_images ( id, url, ordre )
    `)
    .eq('id', id)
    .single()

  if (error || !bien) {
    return (
      <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 text-center">
        <h1 className="text-2xl font-bold text-red-500 mb-4">Bien introuvable</h1>
        <p className="text-ardoise-gris">
          Ce bien n&apos;existe pas ou vous n&apos;avez pas l&apos;autorisation de le modifier.
        </p>
      </div>
    )
  }

  // Autoriser le propriétaire du bien OU un administrateur actif
  if (bien.proprietaire_id !== user.id && !isAdmin) {
    redirect('/mes-annonces')
  }

  const isEditingOtherOwner = isAdmin && bien.proprietaire_id !== user.id
  const backHref = isEditingOtherOwner ? '/admin/annonces' : '/mes-annonces'

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 lg:p-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 text-sm font-bold text-ardoise-gris hover:text-indigo-principal transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {isEditingOtherOwner ? 'Retour à la gestion Admin des annonces' : 'Retour à mes annonces'}
        </Link>

        {isAdmin && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-principal text-xs font-black">
            <ShieldCheck className="w-3.5 h-3.5" />
            Édition Administrateur
          </span>
        )}
      </div>

      <h1 className="font-display text-3xl font-black text-quasi-noir">
        Modifier l&apos;annonce
      </h1>

      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xs border border-slate-200/80">
        <FormulaireBien bien={bien} redirectAfterSave={backHref} />
      </div>
    </div>
  )
}
