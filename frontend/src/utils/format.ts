const fmt = new Intl.NumberFormat('fr-FR');

export function money(value: number) {
  return fmt.format(Math.round(value || 0)) + ' FCFA';
}

export function num(value: number) {
  return fmt.format(Math.round(value || 0));
}

export function img(url: string | undefined | null, width = 600) {
  if (!url) return '/logo-mark.png';
  if (url.includes('images.unsplash.com')) return `${url.split('?')[0]}?auto=format&fit=crop&w=${width}&q=75`;
  return url;
}

export function discount(price: number, oldprice?: number | null) {
  if (!oldprice || oldprice <= price) return 0;
  return Math.round((1 - price / oldprice) * 100);
}

function parse(value: string) {
  return new Date(value + (/[zZ]|[+-]\d\d:?\d\d$/.test(value) ? '' : 'Z'));
}

export function date(value: string) {
  return parse(value).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
}

export function day(value: string) {
  return parse(value).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function ago(value: string) {
  const s = (Date.now() - parse(value).getTime()) / 1000;
  if (s < 60) return 'à l’instant';
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  if (s < 86400 * 30) return `il y a ${Math.floor(s / 86400)} j`;
  return day(value);
}

export function waLink(phone: string, text: string) {
  return `https://wa.me/${(phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}

export const STATUS: Record<string, { label: string; tone: string }> = {
  new: { label: 'Nouvelle', tone: 'blue' },
  confirmed: { label: 'Confirmée', tone: 'violet' },
  shipped: { label: 'Expédiée', tone: 'amber' },
  delivered: { label: 'Livrée', tone: 'green' },
  cancelled: { label: 'Annulée', tone: 'gray' },
};
