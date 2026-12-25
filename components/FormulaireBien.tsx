'use client'

import React, { useState } from 'react'
import type { Bien, BienImage } from '@/types'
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
import { GripVertical, Zap, Droplets, Sofa, ShieldCheck, SunMedium, FileCheck2, UserCheck } from 'lucide-react'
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
        formState: { errors, isSubmitting }
    } = useForm<BienFormData>({
        resolver: zodResolver(bienSchema) as unknown as import("react-hook-form").Resolver<BienFormData>,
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
        }
    })

    const type = watch('type')
    const transaction = watch('transaction')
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
    const [ownerOptions, setOwnerOptions] = useState<{ id: string; nom: string; telephone: string | null }[]>([])
    const [targetOwnerId, setTargetOwnerId] = useState<string>(bien?.proprietaire_id || '')

    React.useEffect(() => {
        let active = true
        async function loadAdminConcierge() {
            const { data: { user } } = await supabase.auth.getUser()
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
            setErreur("Veuillez taper le nom du quartier ou de la ville et cliquer sur l'adresse proposée.")
            return
        }

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                setErreur('Vous devez être connecté.')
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
                // Vérification de la limite de biens selon le forfait (3 biens gratuits par défaut)
                const [{ data: profile }, { count: nbBiens }] = await Promise.all([
                    supabase.from('profiles').select('role, plan_nom').eq('id', user.id).single(),
                    supabase.from('biens').select('*', { count: 'exact', head: true }).eq('proprietaire_id', user.id),
                ])

                if (profile?.role !== 'admin' && !canAddBien(profile?.plan_nom, nbBiens || 0)) {
                    const plan = getPlanDetails(profile?.plan_nom)
                    setErreur(`Limite atteinte (${nbBiens}/${plan.maxBiens} biens sur votre forfait ${plan.displayName}). Passez au forfait mensuel pour ajouter d'autres biens.`)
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
                const lastOrdre = anciennesImages.length > 0 
                    ? Math.max(...anciennesImages.map(img => img.ordre)) 
                    : -1;

                const optionsCompression = {
                    maxSizeMB: 0.4,
                    maxWidthOrHeight: 1600,
                    useWebWorker: true,
                    fileType: 'image/webp'
                };

                for (let i = 0; i < images.length; i++) {
                    const fichierOriginal = images[i]
                    let fichier = fichierOriginal;
                    
                    try {
                        fichier = await imageCompression(fichierOriginal, optionsCompression);
                    } catch (error) {
                        console.error('Erreur lors de la compression', error);
                    }
                    
                    const extension = optionsCompression.fileType === 'image/webp' ? '.webp' : '';
                    const nomFichier = fichier.name.replace(/\.[^/.]+$/, "") + extension;
                    const chemin = `${bienId}/${Date.now()}-${nomFichier}`

                    const { error: erreurUpload } = await supabase.storage
                        .from('biens-images')
                        .upload(chemin, fichier)

                    if (erreurUpload) throw erreurUpload

                    const { data: { publicUrl } } = supabase.storage.from('biens-images').getPublicUrl(chemin)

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
        if (confirm("Voulez-vous vraiment supprimer cette photo ?")) {
            setIsDeletingImg(true)
            try {
                if (isAdminUser) {
                    const resDel = await supprimerImageBienAdmin(imageId)
                    if (!resDel.success) throw new Error(resDel.error)
                } else {
                    await supabase.from('biens_images').delete().eq('id', imageId)
                }
                setAnciennesImages(prev => prev.filter(img => img.id !== imageId))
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

    return (
        <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-6 max-w-xl">
            {isAdminUser && ownerOptions.length > 0 && (
                <div className="bg-indigo-50/80 border border-indigo-200 p-4 rounded-2xl space-y-2">
                    <label className="text-xs font-black uppercase tracking-wider text-indigo-principal flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4" />
                        Mode Conciergerie Admin — Compte propriétaire rattaché
                    </label>
                    <p className="text-xs text-indigo-950/80">
                        Vous pouvez publier cette annonce pour vous-même ou la rattacher directement au compte d&apos;un propriétaire inscrit.
                    </p>
                    <select
                        value={targetOwnerId}
                        onChange={(e) => setTargetOwnerId(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white rounded-xl border border-indigo-200 text-sm font-bold text-quasi-noir outline-none focus:ring-2 focus:ring-indigo-principal"
                    >
                        {ownerOptions.map((o) => (
                            <option key={o.id} value={o.id}>
                                {o.nom || 'Utilisateur'} {o.telephone ? `— ${o.telephone}` : ''}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {isEditMode && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-sable-fond/60 p-4 rounded-2xl border border-ardoise-gris/15">
                    <div>
                        <label className="block text-sm font-bold mb-1.5 text-quasi-noir">État actuel du bien</label>
                        <select
                            {...register('statut')}
                            className="w-full px-4 py-3 border-transparent bg-white rounded-2xl focus:ring-2 focus:ring-indigo-principal transition-all ring-1 ring-black/5 outline-none text-quasi-noir font-bold"
                        >
                            <option value="disponible">Disponible</option>
                            <option value="reserve">Réservé</option>
                            <option value="loue">Déjà Loué</option>
                            <option value="vendu">Déjà Vendu</option>
                        </select>
                        {errors.statut && <p className="text-red-500 text-xs mt-1">{errors.statut.message}</p>}
                    </div>
                    <div className="flex items-center pt-6">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                {...register('publie')}
                                className="w-5 h-5 text-indigo-principal rounded border-ardoise-gris/30 focus:ring-indigo-principal"
                            />
                            <span className="text-sm font-bold text-quasi-noir">Montrer cette annonce sur le site</span>
                        </label>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-bold mb-1.5 text-quasi-noir">1. Que voulez-vous faire ?</label>
                    <select
                        {...register('transaction')}
                        className="w-full px-4 py-3 border-transparent bg-sable-fond rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white transition-all ring-1 ring-black/5 outline-none text-quasi-noir font-bold"
                    >
                        <option value="location">Mettre en location (Louer)</option>
                        <option value="vente">Mettre en vente (Vendre)</option>
                    </select>
                    {errors.transaction && <p className="text-red-500 text-xs mt-1">{errors.transaction.message}</p>}
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1.5 text-quasi-noir">2. Quel type de bien ?</label>
                    <select
                        {...register('type')}
                        className="w-full px-4 py-3 border-transparent bg-sable-fond rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white transition-all ring-1 ring-black/5 outline-none text-quasi-noir font-bold"
                    >
                        <option value="appartement">Appartement / Chambre / Studio</option>
                        <option value="maison">Maison / Villa</option>
                        <option value="terrain">Terrain</option>
                    </select>
                    {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type.message}</p>}
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold mb-1 text-quasi-noir">3. Titre de votre annonce</label>
                <p className="text-xs text-ardoise-gris mb-2">Écrivez un titre simple (ex: Chambre-salon propre à Keur Massar ou Villa 4 chambres à Mbour)</p>
                <input
                    {...register('titre')}
                    className="w-full px-4 py-3 border-transparent bg-sable-fond rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white transition-all ring-1 ring-black/5 outline-none text-quasi-noir placeholder:text-ardoise-gris/50"
                    placeholder="Ex: Appartement 2 chambres + salon à Sacré-Cœur"
                />
                {errors.titre && <p className="text-red-500 text-xs mt-1">{errors.titre.message}</p>}
            </div>

            <div>
                <label className="block text-sm font-bold mb-1 text-quasi-noir">
                    4. Où se trouve le bien ? (Ville ou Quartier au Sénégal) {isEditMode && '(tapez pour changer)'}
                </label>
                <p className="text-xs text-ardoise-gris mb-2">Tapez le nom du quartier (ex: Parcelles Assainies, Keur Massar, Thiès...) puis cliquez sur la proposition.</p>
                {isEditMode && <div className="mb-2 text-sm font-bold text-indigo-principal">Adresse enregistrée : {bien.adresse}</div>}
                <ChampAdresse 
                    onSelect={(val) => {
                        setValue('adresse', val?.adresse || undefined)
                        setValue('ville', val?.ville || undefined)
                        setValue('quartier', val?.quartier || undefined)
                        setValue('latitude', val?.latitude || undefined)
                        setValue('longitude', val?.longitude || undefined)
                    }} 
                />
                {!adresseValue && !isEditMode && <p className="text-ardoise-gris/70 text-xs mt-1">Tapez et choisissez le quartier dans la liste qui s&apos;affiche.</p>}
                
                {latitudeValue && longitudeValue && (
                    <div className="mt-4">
                        <label className="block text-sm font-bold mb-1.5 text-quasi-noir">Position exacte sur la carte (vous pouvez déplacer le point)</label>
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                    <label className="block text-sm font-bold mb-1.5 text-quasi-noir">
                        {transaction === 'location' ? 'Loyer par mois (FCFA) *' : 'Prix de vente (FCFA) *'}
                    </label>
                    <input
                        type="number"
                        {...register('prix')}
                        placeholder={transaction === 'location' ? 'Ex: 125000' : 'Ex: 15000000'}
                        className="w-full px-4 py-3 border-transparent bg-sable-fond rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white transition-all ring-1 ring-black/5 outline-none text-quasi-noir font-bold"
                    />
                    {errors.prix && <p className="text-red-500 text-xs mt-1">{errors.prix.message}</p>}
                </div>
                {type !== 'terrain' && (
                    <div>
                        <label className="block text-sm font-bold mb-1.5 text-quasi-noir">Nombre de chambres</label>
                        <input
                            type="number"
                            {...register('nb_chambres')}
                            placeholder="Ex: 2"
                            className="w-full px-4 py-3 border-transparent bg-sable-fond rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white transition-all ring-1 ring-black/5 outline-none text-quasi-noir"
                        />
                        {errors.nb_chambres && <p className="text-red-500 text-xs mt-1">{errors.nb_chambres.message}</p>}
                    </div>
                )}
                <div>
                    <label className="block text-sm font-bold mb-1.5 text-quasi-noir">Surface m² (optionnel)</label>
                    <input
                        type="number"
                        {...register('superficie')}
                        placeholder="Ex: 150"
                        className="w-full px-4 py-3 border-transparent bg-sable-fond rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white transition-all ring-1 ring-black/5 outline-none text-quasi-noir"
                    />
                    {errors.superficie && <p className="text-red-500 text-xs mt-1">{errors.superficie.message}</p>}
                </div>
            </div>

            {/* Conditions & Équipements pratiques au Sénégal */}
            <div className="bg-sable-fond/70 p-5 rounded-2xl border border-slate-200/80 space-y-4">
                <div>
                    <p className="text-sm font-black text-quasi-noir">
                        Conditions &amp; Équipements au Sénégal (Optionnel)
                    </p>
                    <p className="text-xs text-ardoise-gris mt-0.5">
                        Cochez en 1 clic ce qui s&apos;applique : vos clients verront des informations claires dès l&apos;ouverture de l&apos;annonce.
                    </p>
                </div>

                {transaction === 'location' && type !== 'terrain' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-quasi-noir mb-1.5">
                                Mois de caution demandés
                            </label>
                            <select
                                value={criteres.cautionMois || ''}
                                onChange={(e) =>
                                    setCriteres((prev) => ({
                                        ...prev,
                                        cautionMois: e.target.value ? Number(e.target.value) : null,
                                    }))
                                }
                                className="w-full px-3.5 py-2.5 bg-white rounded-xl ring-1 ring-black/10 text-sm font-bold text-quasi-noir outline-none focus:ring-2 focus:ring-indigo-principal"
                            >
                                <option value="">Non précisé</option>
                                <option value="1">1 mois de caution</option>
                                <option value="2">2 mois de caution</option>
                                <option value="3">3 mois de caution</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-quasi-noir mb-1.5">
                                Mois d&apos;avance (loyer d&apos;entrée)
                            </label>
                            <select
                                value={criteres.avanceMois || ''}
                                onChange={(e) =>
                                    setCriteres((prev) => ({
                                        ...prev,
                                        avanceMois: e.target.value ? Number(e.target.value) : null,
                                    }))
                                }
                                className="w-full px-3.5 py-2.5 bg-white rounded-xl ring-1 ring-black/10 text-sm font-bold text-quasi-noir outline-none focus:ring-2 focus:ring-indigo-principal"
                            >
                                <option value="">Non précisé</option>
                                <option value="1">1 mois d&apos;avance</option>
                                <option value="2">2 mois d&apos;avance</option>
                                <option value="3">3 mois d&apos;avance</option>
                            </select>
                        </div>
                    </div>
                )}

                {(type === 'terrain' || transaction === 'vente') && (
                    <div>
                        <label className="block text-xs font-bold text-quasi-noir mb-1.5 flex items-center gap-1.5">
                            <FileCheck2 className="w-4 h-4 text-indigo-principal" />
                            Nature juridique / Papier du bien
                        </label>
                        <select
                            value={criteres.papierTerrain || ''}
                            onChange={(e) =>
                                setCriteres((prev) => ({
                                    ...prev,
                                    papierTerrain: (e.target.value as PapierTerrain) || null,
                                }))
                            }
                            className="w-full px-3.5 py-2.5 bg-white rounded-xl ring-1 ring-black/10 text-sm font-bold text-quasi-noir outline-none focus:ring-2 focus:ring-indigo-principal"
                        >
                            <option value="">Non précisé</option>
                            <option value="Titre Foncier">Titre Foncier individuel (TF)</option>
                            <option value="Bail">Bail officiel</option>
                            <option value="Deliberation">Délibération communale</option>
                        </select>
                    </div>
                )}

                {type !== 'terrain' && (
                    <div>
                        <p className="text-xs font-bold text-quasi-noir mb-2">
                            Équipements disponibles sur place
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {[
                                { key: 'woyofal' as const, label: 'Compteur Woyofal individuel', icon: Zap },
                                { key: 'eauCourante' as const, label: "Eau Sen'Eau / Forage 24h/24", icon: Droplets },
                                { key: 'meuble' as const, label: 'Logement meublé', icon: Sofa },
                                { key: 'gardiennage' as const, label: 'Gardiennage / Sécurité', icon: ShieldCheck },
                                { key: 'groupeElectrogene' as const, label: 'Groupe électrogène / Solaire', icon: SunMedium },
                            ].map(({ key, label, icon: Icon }) => {
                                const active = Boolean(criteres[key])
                                return (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() =>
                                            setCriteres((prev) => ({ ...prev, [key]: !prev[key] }))
                                        }
                                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                            active
                                                ? 'bg-indigo-principal text-white border-indigo-principal shadow-xs'
                                                : 'bg-white text-quasi-noir border-slate-200 hover:border-indigo-principal/40'
                                        }`}
                                    >
                                        <Icon className="w-3.5 h-3.5" />
                                        {label}
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                )}
            </div>

            <div>
                <label className="block text-sm font-bold mb-1 text-quasi-noir">Détails supplémentaires (Description)</label>
                <p className="text-xs text-ardoise-gris mb-2">Précisez par exemple : nombre de salles de bain, étage, conditions (caution/avance), proximité route...</p>
                <textarea
                    {...register('description')}
                    rows={4}
                    placeholder="Ex: Appartement au 1er étage, bien aéré, compteur Woyofal personnel, eau Sones disponible..."
                    className="w-full px-4 py-3 border-transparent bg-sable-fond rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white transition-all ring-1 ring-black/5 outline-none text-quasi-noir"
                />
                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <div>
                    <label className="block text-sm font-bold mb-1.5 text-quasi-noir">Votre numéro pour les appels</label>
                    <input
                        type="tel"
                        {...register('telephone')}
                        placeholder="Ex: 77 123 45 67"
                        className="w-full px-4 py-3 border-transparent bg-sable-fond rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white transition-all ring-1 ring-black/5 outline-none text-quasi-noir placeholder:text-ardoise-gris/50"
                    />
                    {errors.telephone && <p className="text-red-500 text-xs mt-1">{errors.telephone.message}</p>}
                </div>
                <div>
                    <label className="block text-sm font-bold mb-1.5 text-quasi-noir">Votre numéro WhatsApp</label>
                    <input
                        type="tel"
                        {...register('whatsapp')}
                        placeholder="Ex: 77 123 45 67"
                        className="w-full px-4 py-3 border-transparent bg-sable-fond rounded-2xl focus:ring-2 focus:ring-indigo-principal focus:bg-white transition-all ring-1 ring-black/5 outline-none text-quasi-noir placeholder:text-ardoise-gris/50"
                    />
                    {errors.whatsapp && <p className="text-red-500 text-xs mt-1">{errors.whatsapp.message}</p>}
                </div>
            </div>

            <div className="pt-2">
                {isEditMode && anciennesImages.length > 0 && (
                    <>
                        <label className="block text-sm font-bold mb-1 text-quasi-noir">Photos déjà en ligne</label>
                        <p className="text-xs text-ardoise-gris mb-3 flex items-center gap-1">
                            <GripVertical className="w-3 h-3" /> Glissez pour changer l&apos;ordre — la 1ère photo est la couverture
                        </p>
                        <DndContext
                            sensors={dndSensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={anciennesImages.map((img) => img.id || img.url)}
                                strategy={rectSortingStrategy}
                            >
                                <div className="flex gap-3 mb-4 overflow-x-auto pb-2 flex-wrap">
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
                    </>
                )}

                <label className="block text-sm font-bold mb-2 text-quasi-noir">
                    {isEditMode ? 'Ajouter d\'autres photos' : '5. Ajouter les photos du bien'}
                </label>
                <div className="relative border-2 border-dashed border-indigo-principal/40 bg-indigo-50/30 rounded-2xl p-8 hover:border-indigo-principal hover:bg-indigo-50/60 transition-colors group cursor-pointer flex flex-col items-center justify-center text-center">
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
                    <div className="w-16 h-16 bg-indigo-principal/15 text-indigo-principal rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                    </div>
                    <p className="text-quasi-noir font-bold mb-1 group-hover:text-indigo-principal transition-colors">
                        Appuyez ici pour choisir les photos sur votre téléphone ou ordinateur
                    </p>
                    <p className="text-xs text-ardoise-gris">Les belles photos attirent 3 fois plus de clients !</p>

                    {images.length > 0 && (
                        <div className="mt-6 w-full border-t border-ardoise-gris/20 pt-4">
                            <p className="text-xs font-bold text-indigo-principal uppercase tracking-wide mb-3 text-left">
                                {images.length} photo{images.length > 1 ? 's' : ''} prête{images.length > 1 ? 's' : ''} à être envoyée{images.length > 1 ? 's' : ''}
                            </p>
                            <div className="flex flex-wrap gap-2 justify-start">
                                {previews.map((src, idx) => (
                                    <div key={src} className="relative w-20 h-20 shrink-0">
                                        <img
                                            src={src}
                                            alt={`Aperçu ${idx + 1}`}
                                            className="w-full h-full object-cover rounded-xl border border-ardoise-gris/20 shadow-sm"
                                        />
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                const newImages = images.filter((_, i) => i !== idx)
                                                const newPreviews = previews.filter((_, i) => i !== idx)
                                                setImages(newImages)
                                                setPreviews(newPreviews)
                                            }}
                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center font-bold text-xs hover:bg-red-600 shadow-sm z-20"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {erreur && <p className="text-red-600 bg-red-50 p-3 rounded-xl font-bold text-sm">{erreur}</p>}

            <div className="pt-4 flex justify-end">
                <button
                    type="submit"
                    disabled={isSubmitting || isDeletingImg}
                    className="w-full sm:w-auto rounded-2xl bg-indigo-principal text-white px-8 py-4 font-bold hover:bg-indigo-600 transition-all active:scale-95 shadow-lg disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer text-base"
                >
                    {isSubmitting ? (isEditMode ? 'Enregistrement en cours...' : 'Publication en cours...') : (isEditMode ? 'Enregistrer mes modifications' : "Publier mon annonce maintenant")}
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
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: img.id || img.url })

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
            className="relative shrink-0 w-24 h-24 select-none"
        >
            <Image
                src={img.url}
                alt="Photo du bien"
                fill
                className="object-cover rounded-xl shadow-sm border border-ardoise-gris/10"
                draggable={false}
            />
            {idx === 0 && (
                <span className="absolute bottom-1 left-1 right-1 bg-indigo-principal/90 text-white text-[9px] font-bold text-center rounded-md py-0.5 leading-none">
                    Principale
                </span>
            )}
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation()
                    onDelete(img.id || img.url, e)
                }}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold text-xs hover:bg-red-600 shadow-sm z-20"
                style={{ cursor: 'pointer' }}
            >
                &times;
            </button>
        </div>
    )
}
