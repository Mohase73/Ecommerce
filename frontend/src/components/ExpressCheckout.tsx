import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronDown, MessageCircle, Pencil, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { apiRequest, extractErrorMessage } from '../api/client';
import { money, waLink } from '../utils/format';
import { shippingFor } from '../pages/Cart';
import { useCoupon } from '../hooks/useCoupon';
import CouponField from './CouponField';
import { fill } from '../siteContent';

interface Result { number: string; total: number; items: { name: string; variant?: string; qty: number }[] }
interface Info { name: string; phone: string; city: string; address: string; email: string; note: string }

const KEY = 'ds_checkout';
const blank: Info = { name: '', phone: '', city: '', address: '', email: '', note: '' };

/** Numéro local (« 70 00 00 01 ») → format international attendu par le serveur (+22670000001). */
function normPhone(v: string) {
  const d = v.replace(/[^\d+]/g, '');
  if (d.startsWith('+')) return d;
  if (d.startsWith('00')) return '+' + d.slice(2);
  return '+226' + d;
}

function load(): Info {
  try { return { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}'), note: '' }; } catch { return { ...blank }; }
}

/** Commande en une seule étape : 3 champs, client mémorisé, paiement à la livraison. */
export default function ExpressCheckout({ onDone }: { onDone?: () => void }) {
  const { items, total, clear } = useCart();
  const { settings, site } = useSettings();
  const C = site.checkout;
  const cities = C.cities.length ? C.cities : ['Ouagadougou'];
  const [form, setForm] = useState<Info>(() => { const f = load(); return { ...f, city: f.city || cities[0] }; });
  const known = !!(form.name && form.phone && form.address);
  const [editing, setEditing] = useState(!known);
  const [more, setMore] = useState(false);
  const [showCoupon, setShowCoupon] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<Result | null>(null);
  const coupon = useCoupon(total);
  const shipping = coupon.freeshipping ? 0 : shippingFor(total, settings.freeshipping, settings.shippingfee);
  const grand = total - coupon.discount + shipping;

  const set = (k: keyof Info) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 8) { setError('Numéro de téléphone incomplet (8 chiffres)'); return; }
    setBusy(true);
    setError('');
    try {
      const res = await apiRequest<Result>('Orders|create', { ...form, phone: normPhone(form.phone), email: form.email || undefined, note: form.note || undefined, coupon: coupon.result?.code || undefined, items: items.map((i) => ({ productid: i.productid, variantid: i.variantid || undefined, qty: i.qty })) });
      const { note: _n, ...keep } = form;
      localStorage.setItem(KEY, JSON.stringify(keep));
      clear();
      setDone(res);
    } catch (err) {
      const msg = extractErrorMessage(err);
      setError(/phone/i.test(msg) ? 'Numéro de téléphone invalide' : /invalid|required/i.test(msg) ? 'Vérifiez les informations saisies' : msg);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    const text = `Bonjour ${settings.storename}, je viens de passer la commande ${done.number} :\n${done.items.map((i) => `• ${i.qty} x ${i.name}${i.variant ? ' (' + i.variant + ')' : ''}`).join('\n')}\nTotal : ${money(done.total)}`;
    return (
      <div className="xc-done">
        <motion.span className="xc-done-icon" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}><Check size={26} /></motion.span>
        <b>Merci {form.name.split(' ')[0]}, c’est commandé !</b>
        <p>Commande <strong>{done.number}</strong> · {money(done.total)} à payer à la livraison. {fill(C.thanks, { telephone: form.phone.replace(/^\+226/, ''), nom: form.name.split(' ')[0] })}</p>
        {settings.whatsapp && <a className="btn btn-ghost" href={waLink(settings.whatsapp, text)} target="_blank" rel="noreferrer"><MessageCircle size={14} /> Suivre sur WhatsApp</a>}
        {onDone && <button className="link-muted" onClick={onDone}>Continuer mes achats</button>}
      </div>
    );
  }

  return (
    <form className="xc" onSubmit={submit}>
      {editing ? (
        <div className="xc-fields">
          <label className="xc-field"><span>Nom et prénom</span><input required value={form.name} onChange={set('name')} autoComplete="name" placeholder="Ex : Awa Ouédraogo" /></label>
          <label className="xc-field"><span>Téléphone</span><div className="xc-tel"><em>+226</em><input required type="tel" inputMode="tel" value={form.phone.replace(/^\+226/, '')} onChange={set('phone')} autoComplete="tel" placeholder="70 00 00 00" /></div></label>
          <div className="xc-two">
            <label className="xc-field"><span>Ville</span>
              <select value={form.city} onChange={set('city')}>{[...new Set([form.city, ...cities])].map((c) => <option key={c}>{c}</option>)}</select>
            </label>
            <label className="xc-field"><span>Quartier / repère</span><input required value={form.address} onChange={set('address')} autoComplete="street-address" placeholder="Ex : Ouaga 2000, près de…" /></label>
          </div>
        </div>
      ) : (
        <div className="xc-known">
          <Truck size={18} />
          <div><b>{form.name}</b><small>{form.phone.replace(/^\+226/, '')} · {form.address}, {form.city}</small></div>
          <button type="button" className="xc-edit" onClick={() => setEditing(true)} aria-label="Modifier mes informations"><Pencil size={14} /></button>
        </div>
      )}

      <button type="button" className={`xc-more ${more ? 'open' : ''}`} onClick={() => setMore(!more)}>Ajouter une note ou un e-mail <ChevronDown size={14} /></button>
      {more && (
        <div className="xc-fields">
          <label className="xc-field"><span>Note pour le livreur</span><input value={form.note} onChange={set('note')} placeholder="Ex : appeler avant de passer" /></label>
          <label className="xc-field"><span>E-mail (pour le reçu)</span><input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
        </div>
      )}

      <div className="xc-sum">
        <div className="row"><span>Articles</span><span>{money(total)}</span></div>
        {coupon.discount > 0 && <div className="row discount"><span>Code {coupon.result?.code}</span><span>−{money(coupon.discount)}</span></div>}
        <div className="row"><span>Livraison</span><span>{shipping ? money(shipping) : 'Offerte'}</span></div>
        {!coupon.result && !showCoupon ? <button type="button" className="xc-link" onClick={() => setShowCoupon(true)}>J’ai un code promo</button> : <CouponField coupon={coupon} />}
        <div className="row total"><span>À payer à la livraison</span><span>{money(grand)}</span></div>
      </div>

      {error && <p className="err">{error}</p>}
      <button className="btn xc-go" disabled={busy || !items.length}>{busy ? 'Envoi…' : <>{C.button} · {money(grand)}</>}</button>
      {C.note && <small className="xc-note">{C.note}</small>}
    </form>
  );
}
