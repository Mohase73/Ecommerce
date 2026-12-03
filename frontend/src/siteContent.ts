/** Contenu modifiable du site public (Admin → Site public). Le serveur ne stocke que ce qui a été modifié ;
 * tout le reste vient de ces valeurs par défaut. */

export type SectionId = 'hero' | 'perks' | 'categories' | 'flash' | 'products';
export type PerkIcon = 'truck' | 'wallet' | 'rotate' | 'shield' | 'clock' | 'gift' | 'phone' | 'star' | 'heart' | 'tag';

export interface SiteContent {
  brand: { logo: string; name1: string; name2: string };
  header: { search: string; promos: boolean; promosSmall: string; promosLabel: string; contact: boolean; contactSmall: string; contactLabel: string; menuLabel: string };
  home: {
    sections: { id: SectionId; on: boolean }[];
    tiles: {
      whatsapp: { on: boolean; small: string; title: string; cta: string };
      welcome: { on: boolean; small: string; title: string; code: string; cta: string; url: string };
    };
    perks: { icon: PerkIcon; title: string; text: string }[];
    categories: { title: string; link: string };
    flash: { tag: string; text: string; star: string; cta: string; count: number };
    products: { tabs: { key: 'new' | 'popular' | 'sale'; label: string; on: boolean }[]; count: number; link: string };
  };
  product: { buyNow: string; addToCart: string; shipping: string; returns: string };
  checkout: { cities: string[]; title: string; button: string; note: string; thanks: string };
  footer: { newsletter: string; newsletterText: string; col1: string; col2: string; col3: string; admin: boolean; payments: string[]; company: { name: string; legal: string; rccm: string; ifu: string; address: string; extra: string }; socials: { facebook: string; instagram: string; tiktok: string; youtube: string } };
  about: { kicker: string; title: string; intro: string; values: { title: string; text: string }[]; cta: string };
}

export const SECTION_LABELS: Record<SectionId, string> = {
  hero: 'Bannière + tuiles',
  perks: 'Avantages',
  categories: 'Catégories',
  flash: 'Vente flash',
  products: 'Produits (onglets)',
};

export const PERK_ICONS: { v: PerkIcon; l: string }[] = [
  { v: 'truck', l: 'Camion' }, { v: 'wallet', l: 'Portefeuille' }, { v: 'rotate', l: 'Retour' }, { v: 'shield', l: 'Bouclier' }, { v: 'clock', l: 'Horloge' },
  { v: 'gift', l: 'Cadeau' }, { v: 'phone', l: 'Téléphone' }, { v: 'star', l: 'Étoile' }, { v: 'heart', l: 'Cœur' }, { v: 'tag', l: 'Étiquette' },
];

export const SITE_DEFAULTS: SiteContent = {
  brand: { logo: '/logo-mark.png', name1: 'Digital', name2: 'store' },
  header: { search: 'Rechercher un article…', promos: true, promosSmall: '', promosLabel: 'Promos', contact: true, contactSmall: '', contactLabel: 'Contact', menuLabel: 'Catégories' },
  home: {
    sections: [{ id: 'hero', on: true }, { id: 'perks', on: true }, { id: 'categories', on: true }, { id: 'flash', on: true }, { id: 'products', on: true }],
    tiles: {
      whatsapp: { on: true, small: '', title: 'Commander sur WhatsApp', cta: 'Écrire' },
      welcome: { on: true, small: '', title: '-10 % avec le code', code: '', cta: 'J’en profite', url: '/boutique' },
    },
    perks: [
      { icon: 'truck', title: 'Livraison 24 h', text: '' },
      { icon: 'wallet', title: 'Paiement à la livraison', text: '' },
      { icon: 'rotate', title: 'Retours sous 7 jours', text: '' },
      { icon: 'shield', title: 'Qualité garantie', text: '' },
    ],
    categories: { title: 'Catégories', link: 'Tout voir' },
    flash: { tag: 'Vente flash', text: '', star: 'À saisir', cta: 'Voir les offres', count: 6 },
    products: {
      tabs: [{ key: 'new', label: 'Nouveautés', on: true }, { key: 'popular', label: 'Meilleures ventes', on: true }, { key: 'sale', label: 'Bonnes affaires', on: true }],
      count: 10,
      link: 'Voir plus',
    },
  },
  product: {
    buyNow: 'Commander maintenant',
    addToCart: 'Ajouter au panier',
    shipping: 'Livraison en 24/48 h, offerte dès {livraison} (sinon {frais}).',
    returns: 'Retour possible sous 7 jours, article en état d’origine.',
  },
  checkout: {
    cities: ['Ouagadougou', 'Bobo-Dioulasso', 'Koudougou', 'Ouahigouya', 'Banfora', 'Kaya'],
    title: 'Commander',
    button: 'Commander',
    note: 'Paiement à la livraison.',
    thanks: 'Nous vous appelons au {telephone}.',
  },
  footer: {
    newsletter: 'Recevez nos offres',
    newsletterText: '',
    col1: 'Catégories', col2: 'Boutique', col3: 'Nous trouver', admin: true,
    payments: ['Espèces', 'Orange Money', 'Moov Money', 'Wave'],
    company: { name: 'Digital Store SARL', legal: 'SARL au capital de 1 000 000 FCFA', rccm: 'BF-OUA-2024-B-00000', ifu: '00000000X', address: 'Avenue Kwame Nkrumah, Ouagadougou, Burkina Faso', extra: '' },
    socials: { facebook: '', instagram: '', tiktok: '', youtube: '' },
  },
  about: {
    kicker: 'À propos',
    title: 'Tout pour le quotidien, à prix juste',
    intro: 'Mode, maison, beauté, sport et high-tech réunis en un seul endroit.',
    values: [
      { title: 'Qualité', text: 'Des articles choisis avec soin.' },
      { title: 'Local', text: 'Des marques d’ici et d’ailleurs.' },
      { title: 'Service', text: 'Joignables par téléphone et WhatsApp.' },
      { title: 'Rapidité', text: 'Commande expédiée en 24 h.' },
    ],
    cta: 'Découvrir la boutique',
  },
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Fusion profonde : les valeurs enregistrées remplacent les valeurs par défaut (les tableaux sont remplacés en entier). */
export function mergeSite<T>(base: T, over: unknown): T {
  if (!isObj(over) || !isObj(base)) return (over === undefined || over === null ? base : (over as T));
  const out: Record<string, unknown> = { ...base };
  for (const k of Object.keys(base)) if (k in over) out[k] = isObj(base[k as keyof T]) ? mergeSite(base[k as keyof T], over[k]) : over[k] ?? base[k as keyof T];
  return out as T;
}

/** Remplace {variables} dans un texte. */
export function fill(text: string, vars: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}
