import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { apiRequest, extractErrorMessage } from '../api/client';
import { img, money, waLink } from '../utils/format';
import { shippingFor } from './Cart';
import { useCoupon } from '../hooks/useCoupon';
import CouponField from '../components/CouponField';

interface Result { number: string; total: number; subtotal: number; shipping: number; discount: number; coupon?: string | null; items: { name: string; variant?: string; qty: number; total: number }[] }

const KEY = 'ds_checkout';

export default function Checkout() {
  const { items, total, clear } = useCart();
  const { settings } = useSettings();
  const [form, setForm] = useState(() => {
    try { return { name: '', phone: '', email: '', city: 'Ouagadougou', address: '', note: '', ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { name: '', phone: '', email: '', city: 'Ouagadougou', address: '', note: '' }; }
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<Result | null>(null);
  const coupon = useCoupon(total);
  const shipping = coupon.freeshipping ? 0 : shippingFor(total, settings.freeshipping, settings.shippingfee);
  const grand = total - coupon.discount + shipping;

  const change = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await apiRequest<Result>('Orders|create', { ...form, email: form.email || undefined, coupon: coupon.result?.code || undefined, items: items.map((i) => ({ productid: i.productid, variantid: i.variantid || undefined, qty: i.qty })) });
      localStorage.setItem(KEY, JSON.stringify({ name: form.name, phone: form.phone, email: form.email, city: form.city, address: form.address }));
      clear();
      setDone(res);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    const text = `Bonjour ${settings.storename}, je viens de passer la commande ${done.number} :\n${done.items.map((i) => `• ${i.qty} x ${i.name}${i.variant ? ' (' + i.variant + ')' : ''}`).join('\n')}\nTotal : ${money(done.total)}`;
    return (
      <div className="container section confirm">
        <motion.div className="confirm-icon" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}><Check size={28} /></motion.div>
        <span className="kicker">Commande {done.number}</span>
        <h1 className="display">Merci, {form.name.split(' ')[0]} !</h1>
        <p>Votre commande est bien enregistrée. Nous vous appelons au <b>{form.phone}</b> pour confirmer la livraison.</p>
        <div className="confirm-box">
          {done.items.map((i, k) => <div key={k} className="row"><span>{i.qty} × {i.name}{i.variant && <small> · {i.variant}</small>}</span><span>{money(i.total)}</span></div>)}
          {done.discount > 0 && <div className="row discount"><span>Code {done.coupon}</span><span>−{money(done.discount)}</span></div>}
          <div className="row"><span>Livraison</span><span>{done.shipping ? money(done.shipping) : 'Offerte'}</span></div>
          <div className="row total"><span>Total à payer</span><span>{money(done.total)}</span></div>
        </div>
        <div className="confirm-actions">
          {settings.whatsapp && <a className="btn btn-dark" href={waLink(settings.whatsapp, text)} target="_blank" rel="noreferrer"><MessageCircle size={14} /> Confirmer sur WhatsApp</a>}
          <Link to="/boutique" className="btn btn-ghost">Continuer mes achats</Link>
        </div>
      </div>
    );
  }

  if (!items.length)
    return (
      <div className="container section empty">
        <h1 className="display">Votre panier est vide</h1>
        <Link to="/boutique" className="btn btn-dark">Découvrir la boutique</Link>
      </div>
    );

  return (
    <div className="container section">
      <h1 className="display">Finaliser la commande</h1>
      <div className="checkout">
        <form className="form" onSubmit={submit}>
          <fieldset>
            <legend><span>1</span> Vos coordonnées</legend>
            <div className="form-row">
              <label>Nom complet *<input required value={form.name} onChange={change('name')} autoComplete="name" /></label>
              <label>Téléphone *<input required type="tel" value={form.phone} onChange={change('phone')} placeholder="+226 70 00 00 00" autoComplete="tel" /></label>
            </div>
            <label>E-mail (facultatif)<input type="email" value={form.email} onChange={change('email')} autoComplete="email" /></label>
          </fieldset>
          <fieldset>
            <legend><span>2</span> Livraison</legend>
            <div className="form-row">
              <label>Ville *<input required value={form.city} onChange={change('city')} autoComplete="address-level2" /></label>
              <label>Adresse / quartier *<input required value={form.address} onChange={change('address')} placeholder="Secteur, rue, repère…" autoComplete="street-address" /></label>
            </div>
            <label>Note pour le livreur<textarea rows={3} value={form.note} onChange={change('note')} /></label>
          </fieldset>
          <fieldset>
            <legend><span>3</span> Paiement</legend>
            <div className="pay-option active"><span className="dot" /> <div><b>Paiement à la livraison</b><small>Espèces ou mobile money à la réception de votre colis.</small></div></div>
          </fieldset>
          {error && <p className="err">{error}</p>}
          <button className="btn btn-dark" disabled={busy}>{busy ? 'Envoi…' : `Confirmer la commande · ${money(grand)}`}</button>
        </form>

        <aside className="summary">
          <h3>Votre panier</h3>
          {items.map((i) => (
            <div key={i.key} className="sum-line">
              <div className="sum-img"><img src={img(i.image, 160)} alt="" /><span>{i.qty}</span></div>
              <div><b>{i.name}</b>{i.variant && <small>{i.variant}</small>}</div>
              <span>{money(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="row"><span>Sous-total</span><span>{money(total)}</span></div>
          {coupon.discount > 0 && <div className="row discount"><span>Code {coupon.result?.code}</span><span>−{money(coupon.discount)}</span></div>}
          <div className="row"><span>Livraison</span><span>{shipping ? money(shipping) : 'Offerte'}</span></div>
          <CouponField coupon={coupon} />
          <div className="row total"><span>Total</span><span>{money(grand)}</span></div>
        </aside>
      </div>
    </div>
  );
}
