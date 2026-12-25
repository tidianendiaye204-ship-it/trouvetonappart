'use client'

import React, { useState } from 'react'
import type { Bien, BienImage, Transaction, TypeBien } from '@/types'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import imageCompression from 'browser-image-compression'
import { createClient } from '@/lib/supabase/client'
import ChampAdresse from './ChampAdresse'
import CartePinpoint from './CartePinpoint'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { bienSchema, BienFormData } from '@/lib/validations/bien.schema'
import { canAddBien, getPlanDetails } from '@/lib/config/pricing'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Building2,
  Camera,
  Check,
  Droplets,
  FileCheck2,
  GripVertical,
  Home,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sofa,
  SunMedium,
  UserCheck,
  X,
  Zap,
} from 'lucide-react'
import {
  CriteresSenegal,
  PapierTerrain,
  parseDescriptionWithCriteres,
  serializeDescriptionWithCriteres,
} from '@/lib/utils/criteresSenegal'
import {
  ajouterImageBienAdmin,
  modifierBienAdmin,
  reordonnerImagesBienAdmin,
  supprimerImageBienAdmin,
} from '@/app/actions/admin'

const INPUT_BASE =
  'w-full px-4 py-3 rounded-2xl bg-sable-fond/80 border border-slate-200/90 text-quasi-noir text-sm font-semibold placeholder:text-ardoise-gris/50 placeholder:font-normal outline-none transition-all focus:bg-white focus:border-indigo-principal focus:ring-4 focus:ring-indigo-principal/10'

const LABEL_BASE = 'block text-xs font-black uppercase tracking-wider text-quasi-noir/80 mb-1.5'

export default function FormulaireBien({
  bien,
  redirectAfterSave,
}: {
  bien?: Partial<Bien> & { biens_images?: BienImage[] }
  redirectAfterSave?: string
}) {
  const router = useRouter()
  const supabase = createClient()
  const isEditMode = !!bien
  const parsedInitial = React.useMemo(
    () => parseDescriptionWithCriteres(bien?.description),
    [bien?.description]
  )
  const [criteres, setCriteres] = useState<CriteresSenegal>(parsedInitial.criteres)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BienFormData>({
    resolver: zodResolver(bienSchema) as unknown as import('react-hook-form').Resolver<BienFormData>,
    defaultValues: {
      titre: bien?.titre || '',
      type: bien?.type || 'appartement',
      transaction: bien?.transaction || 'location',
      prix: bien?.prix || undefined,
      superficie: bien?.superficie || undefined,
      nb_chambres: bien?.nb_chambres || undefined,
      statut: bien?.statut || 'disponible',
      publie: bien?.publie ?? true,
      description: parsedInitial.cleanDescription,
      adresse: bien?.adresse || undefined,
      ville: bien?.ville || undefined,
      quartier: bien?.quartier || undefined,
      latitude: bien?.latitude || undefined,
      longitude: bien?.longitude || undefined,
      telephone: bien?.telephone || '',
      whatsapp: bien?.whatsapp || '',
    },
  })

  const type = watch('type')
  const transaction = watch('transaction')
  const publie = watch('publie')
  const adresseValue = watch('adresse')
  const latitudeValue = watch('latitude')
  const longitudeValue = watch('longitude')

  const [anciennesImages, setAnciennesImages] = useState<BienImage[]>(bien?.biens_images || [])
  const [images, setImages] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])

  const dndSensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const [erreur, setErreur] = useState<string | null>(null)
  const [isDeletingImg, setIsDeletingImg] = useState(false)
  const [isAdminUser, setIsAdminUser] = useState(false)
  const [ownerOptions, setOwnerOptions] = useState<
    { id: string; nom: string; telephone: string | null }[]
  >([])
  const [targetOwnerId, setTargetOwnerId] = useState<string>(bien?.proprietaire_id || '')

  React.useEffect(() => {
    let active = true
    async function loadAdminConcierge() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user || !active) return
      const { data: prof } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()
      if (prof?.role === 'admin' && active) {
        setIsAdminUser(true)
        if (!bien?.proprietaire_id) {
          setTargetOwnerId(user.id)
        }
        const { data: allOwners } = await supabase
          .from('profiles')
          .select('id, nom, telephone')
          .order('nom', { ascending: true })
        if (allOwners && active) {
          setOwnerOptions(allOwners)
        }
      }
    }
    loadAdminConcierge()
    return () => {
      active = false
    }
  }, [supabase, bien?.proprietaire_id])

  async function onSubmit(data: BienFormData) {
    setErreur(null)

    if (!data.adresse) {
      setErreur('Sélectionnez le quartier ou la ville dans la liste proposée.')
      return
    }

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        setErreur('Session expirée. Veuillez vous reconnecter.')
        return
      }

      let bienId = bien?.id
      const assignedOwnerId = isAdminUser && targetOwnerId ? targetOwnerId : user.id
      const payload = {
        ...data,
        description: serializeDescriptionWithCriteres(data.description || '', criteres),
        ...(isAdminUser && targetOwnerId ? { proprietaire_id: assignedOwnerId } : {}),
      }

      if (isEditMode) {
        if (isAdminUser && bienId) {
          const resAdmin = await modifierBienAdmin(bienId, payload as Record<string, unknown>)
          if (!resAdmin.success) throw new Error(resAdmin.error || 'Erreur de modification admin.')
        } else {
          const { error: erreurBien } = await supabase
            .from('biens')
            .update(payload)
            .eq('id', bienId)

          if (erreurBien) throw erreurBien
        }
      } else {
        const [{ data: profile }, { count: nbBiens }] = await Promise.all([
          supabase.from('profiles').select('role, plan_nom').eq('id', user.id).single(),
          supabase
            .from('biens')
            .select('*', { count: 'exact', head: true })
            .eq('proprietaire_id', user.id),
        ])

        if (profile?.role !== 'admin' && !canAddBien(profile?.plan_nom, nbBiens || 0)) {
          const plan = getPlanDetails(profile?.plan_nom)
          setErreur(
            `Limite atteinte (${nbBiens}/${plan.maxBiens} biens sur le forfait ${plan.displayName}).`
          )
          router.refresh()
          return
        }

        const { data: newBien, error: erreurBien } = await supabase
          .from('biens')
          .insert({
            ...payload,
            proprietaire_id: assignedOwnerId,
          })
          .select()
          .single()

        if (erreurBien) throw erreurBien
        bienId = newBien.id
      }

      if (images.length > 0) {
        const lastOrdre =
          anciennesImages.length > 0 ? Math.max(...anciennesImages.map((img) => img.ordre)) : -1

        const optionsCompression = {
          maxSizeMB: 0.4,
          maxWidthOrHeight: 1600,
          useWebWorker: true,
          fileType: 'image/webp',
        }

        for (let i = 0; i < images.length; i++) {
          const fichierOriginal = images[i]
          let fichier = fichierOriginal

          try {
            fichier = await imageCompression(fichierOriginal, optionsCompression)
          } catch (error) {
            console.error('Erreur compression image:', error)
          }

          const extension = optionsCompression.fileType === 'image/webp' ? '.webp' : ''
          const nomFichier = fichier.name.replace(/\.[^/.]+$/, '') + extension
          const chemin = `${bienId}/${Date.now()}-${nomFichier}`

          const { error: erreurUpload } = await supabase.storage
            .from('biens-images')
            .upload(chemin, fichier)

          if (erreurUpload) throw erreurUpload

          const {
            data: { publicUrl },
          } = supabase.storage.from('biens-images').getPublicUrl(chemin)

          if (isAdminUser && bienId) {
            const resImg = await ajouterImageBienAdmin(bienId, publicUrl, lastOrdre + 1 + i)
            if (!resImg.success) throw new Error(resImg.error)
          } else {
            await supabase.from('biens_images').insert({
              bien_id: bienId,
              url: publicUrl,
              ordre: lastOrdre + 1 + i,
            })
          }
        }
      }

      router.push(redirectAfterSave || `/mes-annonces`)
      router.refresh()
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Une erreur est survenue.')
    }
  }

  async function handleDeleteAncienneImage(imageId: string, e: React.MouseEvent) {
    e.preventDefault()
    if (confirm('Supprimer cette photo ?')) {
      setIsDeletingImg(true)
      try {
        if (isAdminUser) {
          const resDel = await supprimerImageBienAdmin(imageId)
          if (!resDel.success) throw new Error(resDel.error)
        } else {
          await supabase.from('biens_images').delete().eq('id', imageId)
        }
        setAnciennesImages((prev) => prev.filter((img) => img.id !== imageId))
      } catch (err) {
        console.error(err)
      } finally {
        setIsDeletingImg(false)
      }
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = anciennesImages.findIndex((img) => img.id === active.id)
    const newIndex = anciennesImages.findIndex((img) => img.id === over.id)
    const newOrder = arrayMove(anciennesImages, oldIndex, newIndex)

    setAnciennesImages(newOrder)

    if (isAdminUser) {
      await reordonnerImagesBienAdmin(
        newOrder
          .filter((img) => Boolean(img.id))
          .map((img, idx) => ({ id: img.id!, ordre: idx }))
      )
    } else {
      await Promise.all(
        newOrder.map((img, idx) =>
          supabase.from('biens_images').update({ ordre: idx }).eq('id', img.id)
        )
      )
    }
  }

  const TYPES_BIEN: { value: TypeBien; label: string; icon: typeof Building2 }[] = [
    { value: 'appartement', label: 'Appartement / Studio', icon: Building2 },
    { value: 'maison', label: 'Maison / Villa', icon: Home },
    { value: 'terrain', label: 'Terrain', icon: MapPin },
  ]

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-6 w-full">
      {/* Conciergerie Admin */}
      {isAdminUser && ownerOptions.length > 0 && (
        <div className="bg-indigo-50/70 border border-indigo-200/80 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="text-xs font-black uppercase tracking-wider text-indigo-principal flex items-center gap-1.5 shrink-0">
            <UserCheck className="w-4 h-4" />
            Compte propriétaire
          </label>
          <select
            value={targetOwnerId}
            onChange={(e) => setTargetOwnerId(e.target.value)}
            className="w-full sm:max-w-xs px-3.5 py-2 bg-white rounded-xl border border-indigo-200 text-xs font-bold text-quasi-noir outline-none focus:ring-2 focus:ring-indigo-principal"
          >
            {ownerOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.nom || 'Utilisateur'} {o.telephone ? `(${o.telephone})` : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Barre État & Visibilité (Mode Édition) */}
      {isEditMode && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-sable-fond/80 p-4 rounded-2xl border border-slate-200/80">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-xs font-black uppercase tracking-wider text-ardoise-gris shrink-0">
              Statut
            </span>
            <select
              {...register('statut')}
              className="px-3.5 py-2 bg-white rounded-xl border border-slate-200 text-xs font-black text-quasi-noir outline-none focus:border-indigo-principal"
            >
              <option value="disponible">Disponible</option>
              <option value="reserve">Réservé</option>
              <option value="loue">Déjà Loué</option>
              <option value="vendu">Déjà Vendu</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setValue('publie', !publie)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
              publie
                ? 'bg-emeraude/12 text-emeraude border-emeraude/30'
                : 'bg-white text-ardoise-gris border-slate-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${publie ? 'bg-emeraude' : 'bg-slate-300'}`}
            />
            {publie ? 'Visible sur le site' : 'Brouillon masqué'}
          </button>
        </div>
      )}

      {/* BLOC 1 : TRANSACTION & TYPE DE BIEN (Sélecteurs tactiles visuels) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5">
          <label className={LABEL_BASE}>Opération</label>
          <div className="grid grid-cols-2 gap-2 p-1 bg-sable-fond rounded-2xl border border-slate-200/80">
            {(
              [
                { val: 'location', label: 'Location' },
                { val: 'vente', label: 'Vente' },
              ] as { val: Transaction; label: string }[]
            ).map((item) => {
              const active = transaction === item.val
              return (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => setValue('transaction', item.val)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    active
                      ? 'bg-indigo-principal text-white shadow-xs'
                      : 'text-ardoise-gris hover:text-quasi-noir'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="md:col-span-7">
          <label className={LABEL_BASE}>Catégorie</label>
          <div className="grid grid-cols-3 gap-2">
            {TYPES_BIEN.map((t) => {
              const Icon = t.icon
              const active = type === t.value
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setValue('type', t.value)}
                  className={`py-2.5 px-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-quasi-noir text-white border-quasi-noir shadow-xs'
                      : 'bg-sable-fond/80 text-quasi-noir border-slate-200/80 hover:bg-white hover:border-indigo-principal/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* BLOC 2 : TITRE & LOCALISATION */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_BASE}>Titre de l&apos;annonce *</label>
          <input
            {...register('titre')}
            className={INPUT_BASE}
            placeholder="Ex: Appartement F3 à Sacré-Cœur"
          />
          {errors.titre && (
            <p className="text-red-500 text-xs font-semibold mt-1">{errors.titre.message}</p>
          )}
        </div>

        <div>
          <label className={LABEL_BASE}>
            Quartier ou ville *{' '}
            {isEditMode && adresseValue && (
              <span className="text-indigo-principal normal-case font-bold">
                ({adresseValue.split(',')[0]})
              </span>
            )}
          </label>
          <ChampAdresse
            onSelect={(val) => {
              setValue('adresse', val?.adresse || undefined)
              setValue('ville', val?.ville || undefined)
              setValue('quartier', val?.quartier || undefined)
              setValue('latitude', val?.latitude || undefined)
              setValue('longitude', val?.longitude || undefined)
            }}
          />
        </div>
      </div>

      {latitudeValue && longitudeValue && (
        <div className="rounded-2xl overflow-hidden border border-slate-200/80">
          <CartePinpoint
            latitude={latitudeValue}
            longitude={longitudeValue}
            onChange={(lat, lng) => {
              setValue('latitude', lat)
              setValue('longitude', lng)
            }}
          />
        </div>
      )}

      {/* BLOC 3 : PRIX, CHAMBRES, SURFACE */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={LABEL_BASE}>
            {transaction === 'location' ? 'Loyer mensuel *' : 'Prix de vente *'}
          </label>
          <div className="relative">
            <input
              type="number"
              {...register('prix')}
              placeholder={transaction === 'location' ? '150000' : '15000000'}
              className={`${INPUT_BASE} pr-16 font-black`}
            />
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-black text-indigo-principal bg-indigo-50 px-2 py-0.5 rounded-md pointer-events-none">
              FCFA
            </span>
          </div>
          {errors.prix && (
            <p className="text-red-500 text-xs font-semibold mt-1">{errors.prix.message}</p>
          )}
        </div>

        {type !== 'terrain' && (
          <div>
            <label className={LABEL_BASE}>Chambres</label>
            <input
              type="number"
              {...register('nb_chambres')}
              placeholder="2"
              className={INPUT_BASE}
            />
          </div>
        )}

        <div>
          <label className={LABEL_BASE}>Surface (m²)</label>
          <input
            type="number"
            {...register('superficie')}
            placeholder="120"
            className={INPUT_BASE}
          />
        </div>
      </div>

      {/* BLOC 4 : CONDITIONS & ÉQUIPEMENTS SÉNÉGAL (Ultra-compact en puces) */}
      <div className="bg-sable-fond/60 p-4 sm:p-5 rounded-2xl border border-slate-200/80 space-y-4">
        {transaction === 'location' && type !== 'terrain' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className={LABEL_BASE}>Caution</span>
              <div className="flex gap-1.5">
                {[null, 1, 2, 3].map((m) => {
                  const active = (criteres.cautionMois || null) === m
                  return (
                    <button
                      key={String(m)}
                      type="button"
                      onClick={() => setCriteres((prev) => ({ ...prev, cautionMois: m }))}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-indigo-principal text-white border-indigo-principal'
                          : 'bg-white text-quasi-noir border-slate-200 hover:border-indigo-principal/40'
                      }`}
                    >
                      {m === null ? '—' : `${m} mois`}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <span className={LABEL_BASE}>Avance</span>
              <div className="flex gap-1.5">
                {[null, 1, 2, 3].map((m) => {
                  const active = (criteres.avanceMois || null) === m
                  return (
                    <button
                      key={String(m)}
                      type="button"
                      onClick={() => setCriteres((prev) => ({ ...prev, avanceMois: m }))}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-indigo-principal text-white border-indigo-principal'
                          : 'bg-white text-quasi-noir border-slate-200 hover:border-indigo-principal/40'
                      }`}
                    >
                      {m === null ? '—' : `${m} mois`}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {(type === 'terrain' || transaction === 'vente') && (
          <div>
            <span className={LABEL_BASE}>Papier juridique</span>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { val: null, label: 'Non précisé' },
                  { val: 'Titre Foncier', label: 'Titre Foncier' },
                  { val: 'Bail', label: 'Bail' },
                  { val: 'Deliberation', label: 'Délibération' },
                ] as { val: PapierTerrain | null; label: string }[]
              ).map((item) => {
                const active = (criteres.papierTerrain || null) === item.val
                return (
                  <button
                    key={String(item.val)}
                    type="button"
                    onClick={() =>
                      setCriteres((prev) => ({ ...prev, papierTerrain: item.val }))
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-principal text-white border-indigo-principal'
                        : 'bg-white text-quasi-noir border-slate-200 hover:border-indigo-principal/40'
                    }`}
                  >
                    {item.val && <FileCheck2 className="w-3.5 h-3.5" />}
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {type !== 'terrain' && (
          <div>
            <span className={LABEL_BASE}>Atouts &amp; Équipements</span>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'woyofal' as const, label: 'Woyofal individuel', icon: Zap },
                { key: 'eauCourante' as const, label: "Eau Sen'Eau 24h/24", icon: Droplets },
                { key: 'meuble' as const, label: 'Meublé', icon: Sofa },
                { key: 'gardiennage' as const, label: 'Sécurité', icon: ShieldCheck },
                { key: 'groupeElectrogene' as const, label: 'Solaire / Groupe', icon: SunMedium },
              ].map(({ key, label, icon: Icon }) => {
                const active = Boolean(criteres[key])
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCriteres((prev) => ({ ...prev, [key]: !prev[key] }))}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-quasi-noir text-white border-quasi-noir'
                        : 'bg-white text-quasi-noir border-slate-200 hover:border-indigo-principal/40'
                    }`}
                  >
                    {active ? <Check className="w-3.5 h-3.5 text-safran-accent" /> : <Icon className="w-3.5 h-3.5 text-ardoise-gris" />}
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* BLOC 5 : CONTACTS & DESCRIPTION */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_BASE}>Téléphone appels</label>
          <div className="relative">
            <Phone className="w-4 h-4 text-ardoise-gris absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="tel"
              {...register('telephone')}
              placeholder="77 123 45 67"
              className={`${INPUT_BASE} pl-10`}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_BASE}>Numéro WhatsApp</label>
          <div className="relative">
            <MessageCircle className="w-4 h-4 text-[#25D366] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="tel"
              {...register('whatsapp')}
              placeholder="77 123 45 67"
              className={`${INPUT_BASE} pl-10`}
            />
          </div>
        </div>
      </div>

      <div>
        <label className={LABEL_BASE}>Description</label>
        <textarea
          {...register('description')}
          rows={3}
          placeholder="Étage, nombre de salles d'eau, proximité route..."
          className={`${INPUT_BASE} resize-none`}
        />
      </div>

      {/* BLOC 6 : PHOTOS COMPACT */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className={`${LABEL_BASE} mb-0`}>Photos du bien</label>
          {isEditMode && anciennesImages.length > 1 && (
            <span className="text-[11px] text-ardoise-gris font-medium flex items-center gap-1">
              <GripVertical className="w-3 h-3" /> Glissez pour réorganiser
            </span>
          )}
        </div>

        {isEditMode && anciennesImages.length > 0 && (
          <DndContext
            sensors={dndSensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={anciennesImages.map((img) => img.id || img.url)}
              strategy={rectSortingStrategy}
            >
              <div className="flex gap-2.5 overflow-x-auto pb-1 flex-wrap">
                {anciennesImages.map((img: BienImage, idx: number) => (
                  <SortableImage
                    key={img.id || img.url}
                    img={img}
                    idx={idx}
                    onDelete={handleDeleteAncienneImage}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        <div className="relative border-2 border-dashed border-slate-300 hover:border-indigo-principal bg-sable-fond/50 hover:bg-indigo-50/40 rounded-2xl p-5 transition-all group cursor-pointer flex items-center justify-center gap-3.5">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              const files = Array.from(e.target.files ?? [])
              setImages(files)
              setPreviews(files.map((f) => URL.createObjectURL(f)))
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="w-11 h-11 bg-white border border-slate-200 text-indigo-principal rounded-xl flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform shrink-0">
            <Camera className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="text-sm font-black text-quasi-noir group-hover:text-indigo-principal transition-colors">
              Ajouter des photos
            </p>
            <p className="text-xs text-ardoise-gris">JPG, PNG ou WebP • Compression automatique</p>
          </div>
        </div>

        {images.length > 0 && (
          <div className="flex flex-wrap gap-2.5 pt-1">
            {previews.map((src, idx) => (
              <div key={src} className="relative w-20 h-20 shrink-0">
                <img
                  src={src}
                  alt={`Aperçu ${idx + 1}`}
                  className="w-full h-full object-cover rounded-xl border border-slate-200 shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImages(images.filter((_, i) => i !== idx))
                    setPreviews(previews.filter((_, i) => i !== idx))
                  }}
                  className="absolute -top-1.5 -right-1.5 bg-quasi-noir text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-600 shadow-xs cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {erreur && (
        <p className="text-red-600 bg-red-50 border border-red-100 p-3.5 rounded-2xl font-bold text-xs">
          {erreur}
        </p>
      )}

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting || isDeletingImg}
          className="btn-shimmer w-full sm:w-auto rounded-2xl bg-indigo-principal hover:bg-indigo-800 text-white px-8 py-3.5 font-black transition-all active:scale-98 shadow-lg shadow-indigo-principal/20 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer text-sm inline-flex items-center justify-center gap-2"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {isSubmitting
            ? 'Enregistrement...'
            : isEditMode
            ? 'Enregistrer'
            : "Publier l'annonce"}
        </button>
      </div>
    </form>
  )
}

function SortableImage({
  img,
  idx,
  onDelete,
}: {
  img: BienImage
  idx: number
  onDelete: (id: string, e: React.MouseEvent) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: img.id || img.url,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: isDragging ? 'grabbing' : 'grab',
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="relative shrink-0 w-20 h-20 select-none"
    >
      <Image
        src={img.url}
        alt="Photo du bien"
        fill
        className="object-cover rounded-xl shadow-2xs border border-slate-200"
        draggable={false}
      />
      {idx === 0 && (
        <span className="absolute bottom-1 left-1 right-1 bg-indigo-principal/90 text-white text-[9px] font-bold text-center rounded-md py-0.5 leading-none">
          Couverture
        </span>
      )}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onDelete(img.id || img.url, e)
        }}
        className="absolute -top-1.5 -right-1.5 bg-quasi-noir text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-600 shadow-xs z-20 cursor-pointer"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  )
}
