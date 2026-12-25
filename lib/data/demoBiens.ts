import type { Bien, TypeBien } from '@/types'

/**
 * Interrupteur global des annonces et visuels d'exemple (Vitrine de lancement).
 * - Tant qu'il y a moins de 6 vraies annonces publiées dans Supabase, ces annonces
 *   d'exemple complètent automatiquement l'accueil, la recherche, la carte GPS et les pages villes.
 * - Dès que vos vrais utilisateurs publient >= 6 annonces (ou si vous passez cette constante à `false`),
 *   les annonces d'exemple disparaissent automatiquement au profit des 100 % vraies annonces !
 */
export const ACTIVER_ANNONCES_VITRINE = true
export const SEUIL_REMPLACEMENT_VRAIES_ANNONCES = 50

/**
 * Coordonnées GPS par défaut des principales villes/quartiers du Sénégal
 * pour afficher un bien sur le Plan même si le propriétaire n'a pas placé d'épingle précise.
 */
const COORDS_VILLES_SENEGAL: { match: string[]; lat: number; lng: number }[] = [
  { match: ['almadies', 'ngor', 'ouakam', 'yoff'], lat: 14.7453, lng: -17.5144 },
  { match: ['sacre-coeur', 'sacre coeur', 'mermoz', 'vdn', 'fann', 'point e'], lat: 14.7167, lng: -17.4677 },
  { match: ['parcelles', 'grand yoff', 'patte d oie', 'mariste'], lat: 14.7565, lng: -17.4382 },
  { match: ['keur massar', 'jaxaay', 'tivaouane peulh', 'niague'], lat: 14.7828, lng: -17.3117 },
  { match: ['pikine', 'guediawaye', 'thiaroye', 'mbao'], lat: 14.758, lng: -17.392 },
  { match: ['diamniadio', 'rufisque', 'kounoune', 'bargny', 'sebikotane'], lat: 14.7189, lng: -17.1812 },
  { match: ['saly', 'mbour', 'somone', 'ngaparou', 'popenguine'], lat: 14.4442, lng: -17.0134 },
  { match: ['thies'], lat: 14.791, lng: -16.9359 },
  { match: ['saint-louis', 'saint louis'], lat: 16.0326, lng: -16.4818 },
  { match: ['touba', 'mbacke', 'diourbel'], lat: 14.85, lng: -15.8833 },
  { match: ['kaolack'], lat: 14.1652, lng: -16.0757 },
  { match: ['ziguinchor', 'cap skirring'], lat: 12.5681, lng: -16.2719 },
  { match: ['dakar', 'plateau', 'medina'], lat: 14.6937, lng: -17.4441 },
]

export function resolveSenegalCoords(bien: {
  id?: string
  latitude?: number | null
  longitude?: number | null
  ville?: string | null
  quartier?: string | null
  adresse?: string | null
}): { latitude: number; longitude: number } {
  if (typeof bien.latitude === 'number' && typeof bien.longitude === 'number') {
    return { latitude: bien.latitude, longitude: bien.longitude }
  }

  const hay = `${bien.quartier || ''} ${bien.ville || ''} ${bien.adresse || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  const found = COORDS_VILLES_SENEGAL.find((c) => c.match.some((m) => hay.includes(m)))
  const base = found || { lat: 14.7167, lng: -17.45 }

  // Léger décalage déterministe par ID pour que deux biens sans GPS ne se superposent pas exactement
  const hash = (bien.id || '0')
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  const offsetLat = ((hash % 11) - 5) * 0.0022
  const offsetLng = (((hash * 7) % 11) - 5) * 0.0022

  return {
    latitude: Number((base.lat + offsetLat).toFixed(6)),
    longitude: Number((base.lng + offsetLng).toFixed(6)),
  }
}

/**
 * Image par défaut élégante selon le type de bien lorsqu'un propriétaire
 * publie une annonce sans avoir encore téléchargé de photo.
 */
export const DEFAULT_IMAGES_BY_TYPE: Record<TypeBien, string> = {
  appartement: '/images/demo/dakar-sacrecoeur-salon.jpg',
  maison: '/images/demo/keur-massar-maison.jpg',
  terrain: '/images/demo/diamniadio-terrain.jpg',
}

export function getFallbackImageForType(type?: string | null): string {
  if (type === 'maison') return DEFAULT_IMAGES_BY_TYPE.maison
  if (type === 'terrain') return DEFAULT_IMAGES_BY_TYPE.terrain
  return DEFAULT_IMAGES_BY_TYPE.appartement
}

const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
const nowIso = new Date().toISOString()

/**
 * 6 annonces vitrines ultra-réalistes couvrant Dakar, Keur Massar, Almadies,
 * Diamniadio, Saly/Mbour et Thiès avec galeries multi-photos et coordonnées GPS exactes.
 */
export const DEMO_BIENS: Bien[] = [
  {
    id: 'demo-sacrecoeur-appartement-f3',
    titre: 'Appartement F3 Moderne Lumineux — Sacré-Cœur 3 / VDN',
    type: 'appartement',
    transaction: 'location',
    prix: 225000,
    superficie: 95,
    nb_chambres: 2,
    quartier: 'Sacré-Cœur 3',
    ville: 'Dakar',
    adresse: 'Sacré-Cœur 3 Pyrotechnie, près VDN, Dakar',
    latitude: 14.7167,
    longitude: -17.4677,
    publie: true,
    statut: 'disponible',
    statut_moderation: 'valide',
    sponsorise_jusqu_a: futureDate,
    photos_verified: true,
    availability_confirmed_at: nowIso,
    trust_score: 95,
    est_exemple: true,
    telephone: '+221 77 036 26 16',
    whatsapp: '+221 77 036 26 16',
    description:
      "Magnifique appartement F3 (2 chambres + grand salon lumineux) situé au 2ème étage d'un immeuble calme et sécurisé à Sacré-Cœur 3, à 2 minutes de la VDN.\n\n• Compteur Woyofal individuel\n• Eau Sen'Eau disponible 24h/24 (avec suppresseur et réservoir)\n• Cuisine équipée avec placards et balcon aéré\n• Gardiennage jour et nuit\n\n(Annonce d'illustration TrouveTonAppart — publiez gratuitement votre bien pour apparaître ici !)",
    image_principale: '/images/demo/dakar-sacrecoeur-salon.jpg',
    biens_images: [
      { id: 'img-sc-1', url: '/images/demo/dakar-sacrecoeur-salon.jpg', ordre: 0 },
      { id: 'img-sc-2', url: '/images/demo/studio-chambre-dakar.jpg', ordre: 1 },
      {
        id: 'img-sc-3',
        url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=1200&auto=format&fit=crop',
        ordre: 2,
      },
      {
        id: 'img-sc-4',
        url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=1200&auto=format&fit=crop',
        ordre: 3,
      },
    ],
    profiles: {
      nom: 'Agence Teranga Immo (Vitrine)',
      is_verified: true,
      type_compte: 'agence',
    },
    created_at: nowIso,
  },
  {
    id: 'demo-keur-massar-chambre-salon',
    titre: 'Appartement 2 Chambres + Salon Neuf — Keur Massar / Parcelles',
    type: 'appartement',
    transaction: 'location',
    prix: 90000,
    superficie: 65,
    nb_chambres: 2,
    quartier: 'Keur Massar Rond-Point',
    ville: 'Keur Massar',
    adresse: 'Keur Massar, près de la route principale, Dakar',
    latitude: 14.7828,
    longitude: -17.3117,
    publie: true,
    statut: 'disponible',
    statut_moderation: 'valide',
    sponsorise_jusqu_a: null,
    photos_verified: true,
    availability_confirmed_at: nowIso,
    trust_score: 90,
    est_exemple: true,
    telephone: '+221 77 036 26 16',
    whatsapp: '+221 77 036 26 16',
    description:
      "Bel appartement propre et très bien aéré dans une maison nouvellement construite à Keur Massar, proche des transports et commerces.\n\n• 2 chambres avec salle d'eau intérieure + toilette visiteur\n• Compteur Woyofal personnel\n• Cour carrelée très propre et quartier calme\n\n(Annonce d'illustration TrouveTonAppart — publiez gratuitement votre bien pour apparaître ici !)",
    image_principale: '/images/demo/studio-chambre-dakar.jpg',
    biens_images: [
      { id: 'img-km-1', url: '/images/demo/studio-chambre-dakar.jpg', ordre: 0 },
      { id: 'img-km-2', url: '/images/demo/keur-massar-maison.jpg', ordre: 1 },
      { id: 'img-km-3', url: '/images/demo/dakar-sacrecoeur-salon.jpg', ordre: 2 },
    ],
    profiles: {
      nom: 'Mamadou Ndiaye (Exemple)',
      is_verified: true,
      type_compte: 'particulier',
    },
    created_at: nowIso,
  },
  {
    id: 'demo-almadies-villa-contemporaine',
    titre: 'Villa Contemporaine 4 Chambres & Jardin — Almadies, Dakar',
    type: 'maison',
    transaction: 'location',
    prix: 650000,
    superficie: 280,
    nb_chambres: 4,
    quartier: 'Les Almadies',
    ville: 'Dakar',
    adresse: 'Zone des Almadies / Ngor Virage, Dakar',
    latitude: 14.7453,
    longitude: -17.5144,
    publie: true,
    statut: 'disponible',
    statut_moderation: 'valide',
    sponsorise_jusqu_a: futureDate,
    photos_verified: true,
    availability_confirmed_at: nowIso,
    trust_score: 96,
    est_exemple: true,
    telephone: '+221 77 036 26 16',
    whatsapp: '+221 77 036 26 16',
    description:
      "Superbe villa moderne aux Almadies à proximité immédiate de la mer, des écoles internationales et des commerces.\n\n• 4 grandes chambres avec salles de bain privatives\n• Double salon lumineux ouvrant sur terrasse et jardin fleuri\n• Garage fermé 2 voitures + groupe électrogène et réserve d'eau\n\n(Annonce d'illustration TrouveTonAppart — publiez gratuitement votre bien pour apparaître ici !)",
    image_principale: '/images/demo/dakar-almadies-villa.jpg',
    biens_images: [
      { id: 'img-alm-1', url: '/images/demo/dakar-almadies-villa.jpg', ordre: 0 },
      { id: 'img-alm-2', url: '/images/demo/dakar-sacrecoeur-salon.jpg', ordre: 1 },
      { id: 'img-alm-3', url: '/images/demo/studio-chambre-dakar.jpg', ordre: 2 },
    ],
    profiles: {
      nom: 'Dakar Prestige Bailleur (Vitrine)',
      is_verified: true,
      type_compte: 'agence',
    },
    created_at: nowIso,
  },
  {
    id: 'demo-diamniadio-terrain-tf',
    titre: 'Terrain Viabilisé 200 m² (Titre Foncier) — Diamniadio / Rufisque',
    type: 'terrain',
    transaction: 'vente',
    prix: 12500000,
    superficie: 200,
    nb_chambres: null,
    quartier: 'Pôle Urbain Diamniadio',
    ville: 'Rufisque',
    adresse: 'Diamniadio Nord, à 5 min de la sortie Autoroute à Péage',
    latitude: 14.7189,
    longitude: -17.1812,
    publie: true,
    statut: 'disponible',
    statut_moderation: 'valide',
    sponsorise_jusqu_a: null,
    photos_verified: true,
    availability_confirmed_at: nowIso,
    trust_score: 92,
    est_exemple: true,
    telephone: '+221 77 036 26 16',
    whatsapp: '+221 77 036 26 16',
    description:
      "Terrain résidentiel de 200 m² entièrement viabilisé (eau, électricité Senelec, voirie pavée et éclairage solaire) au cœur de la zone en pleine expansion de Diamniadio.\n\n• Papier : Titre Foncier individuel (mutation directe chez le notaire)\n• Accès rapide vers Dakar et l'aéroport AIBD par l'autoroute à péage\n\n(Annonce d'illustration TrouveTonAppart — publiez gratuitement votre terrain pour apparaître ici !)",
    image_principale: '/images/demo/diamniadio-terrain.jpg',
    biens_images: [
      { id: 'img-dia-1', url: '/images/demo/diamniadio-terrain.jpg', ordre: 0 },
      { id: 'img-dia-2', url: '/images/demo/keur-massar-maison.jpg', ordre: 1 },
    ],
    profiles: {
      nom: 'Foncier Sénégal Vérifié (Vitrine)',
      is_verified: true,
      type_compte: 'agence',
    },
    created_at: nowIso,
  },
  {
    id: 'demo-saly-mbour-villa-piscine',
    titre: 'Villa Moderne 3 Chambres avec Piscine — Saly Portudal / Mbour',
    type: 'maison',
    transaction: 'vente',
    prix: 68000000,
    superficie: 240,
    nb_chambres: 3,
    quartier: 'Saly Portudal',
    ville: 'Saly',
    adresse: 'Saly Niakh Niakhal, Mbour, Petite Côte',
    latitude: 14.4442,
    longitude: -17.0134,
    publie: true,
    statut: 'disponible',
    statut_moderation: 'valide',
    sponsorise_jusqu_a: null,
    photos_verified: true,
    availability_confirmed_at: nowIso,
    trust_score: 94,
    est_exemple: true,
    telephone: '+221 77 036 26 16',
    whatsapp: '+221 77 036 26 16',
    description:
      "Magnifique villa neuve avec piscine privée située à Saly sur la Petite Côte, idéale pour résidence familiale ou investissement locatif à forte rentabilité.\n\n• 3 suites climatisées + grand séjour donnant sur la piscine\n• À 5 minutes de la plage et des centres commerciaux de Saly\n\n(Annonce d'illustration TrouveTonAppart — publiez gratuitement votre villa pour apparaître ici !)",
    image_principale: '/images/demo/saly-villa-piscine.jpg',
    biens_images: [
      { id: 'img-saly-1', url: '/images/demo/saly-villa-piscine.jpg', ordre: 0 },
      { id: 'img-saly-2', url: '/images/demo/dakar-sacrecoeur-salon.jpg', ordre: 1 },
      { id: 'img-saly-3', url: '/images/demo/studio-chambre-dakar.jpg', ordre: 2 },
    ],
    profiles: {
      nom: 'Petite Côte Immo (Vitrine)',
      is_verified: true,
      type_compte: 'agence',
    },
    created_at: nowIso,
  },
  {
    id: 'demo-thies-maison-familiale',
    titre: 'Maison Familiale R+1 (3 Chambres + Cour) — Thiès Hersent',
    type: 'maison',
    transaction: 'location',
    prix: 150000,
    superficie: 165,
    nb_chambres: 3,
    quartier: 'Hersent / Mbour 1',
    ville: 'Thiès',
    adresse: 'Quartier Hersent, route bitumée, Thiès',
    latitude: 14.791,
    longitude: -16.9359,
    publie: true,
    statut: 'disponible',
    statut_moderation: 'valide',
    sponsorise_jusqu_a: null,
    photos_verified: true,
    availability_confirmed_at: nowIso,
    trust_score: 91,
    est_exemple: true,
    telephone: '+221 77 036 26 16',
    whatsapp: '+221 77 036 26 16',
    description:
      "Belle maison familiale R+1 très spacieuse dans un quartier paisible et accessible de Thiès.\n\n• 3 chambres lumineuses, grand salon familial, cuisine spacieuse et cour avant pavée\n• Compteur Woyofal et eau courante\n\n(Annonce d'illustration TrouveTonAppart — publiez gratuitement votre maison pour apparaître ici !)",
    image_principale: '/images/demo/keur-massar-maison.jpg',
    biens_images: [
      { id: 'img-th-1', url: '/images/demo/keur-massar-maison.jpg', ordre: 0 },
      { id: 'img-th-2', url: '/images/demo/dakar-sacrecoeur-salon.jpg', ordre: 1 },
      { id: 'img-th-3', url: '/images/demo/studio-chambre-dakar.jpg', ordre: 2 },
    ],
    profiles: {
      nom: 'Fatou Sow (Exemple)',
      is_verified: true,
      type_compte: 'particulier',
    },
    created_at: nowIso,
  },
]

export function getDemoBienById(id: string): Bien | null {
  if (!ACTIVER_ANNONCES_VITRINE) return null
  return DEMO_BIENS.find((b) => b.id === id) || null
}

export function filterDemoBiens(filtres?: {
  type?: string
  transaction?: string
  ville?: string
  prix_min?: string
  prix_max?: string
  tri?: string
  nb_chambres?: string
}): Bien[] {
  if (!ACTIVER_ANNONCES_VITRINE) return []

  let list = [...DEMO_BIENS]

  if (filtres?.type) {
    list = list.filter((b) => b.type === filtres.type)
  }
  if (filtres?.transaction) {
    list = list.filter((b) => b.transaction === filtres.transaction)
  }
  if (filtres?.ville && filtres.ville.trim()) {
    const q = filtres.ville
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
    list = list.filter((b) => {
      const hay = `${b.ville || ''} ${b.quartier || ''} ${b.adresse || ''}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
      return hay.includes(q)
    })
  }
  if (filtres?.prix_min && !isNaN(Number(filtres.prix_min))) {
    list = list.filter((b) => b.prix >= Number(filtres.prix_min))
  }
  if (filtres?.prix_max && !isNaN(Number(filtres.prix_max))) {
    list = list.filter((b) => b.prix <= Number(filtres.prix_max))
  }
  if (filtres?.nb_chambres && !isNaN(Number(filtres.nb_chambres))) {
    list = list.filter((b) => (b.nb_chambres || 0) >= Number(filtres.nb_chambres))
  }

  switch (filtres?.tri) {
    case 'prix_asc':
      list.sort((a, b) => a.prix - b.prix)
      break
    case 'prix_desc':
      list.sort((a, b) => b.prix - a.prix)
      break
    case 'superficie':
      list.sort((a, b) => (b.superficie || 0) - (a.superficie || 0))
      break
    default:
      break
  }

  return list
}
