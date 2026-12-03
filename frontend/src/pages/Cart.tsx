import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { img, money } from '../utils/format';
import { useCoupon } from '../hooks/useCoupon';
import CouponField from '../components/CouponField';

export function shippingFor(total: number, free: number, fee: number) {
  if (!total || (free && total >= free)) return 0;
  return fee;
}

export default function Cart() {
  const { items, total, setQty, remove } = useCart();
  const { settings } = useSettings();
  const coupon = useCoupon(total);
  const shipping = coupon.freeshipping ? 0 : shippingFor(total, settings.freeshipping, settings.shippingfee);
  const grand = total - coupon.discount + shipping;

  if (!items.length)
    return (
      <div className="container section empty">
        <h1 className="display">Votre panier est vide</h1>
        <p>Laissez-vous inspirer par nos nouveautés.</p>
        <Link to="/boutique" className="btn btn-dark">Découvrir la boutique <ArrowRight size={14} /></Link>
      </div>
    );

  return (
    <div className="container section">
      <h1 className="display">Panier</h1>
      <div className="cart-layout">
        <div className="cart-lines">
          <div className="cart-row head"><span>Article</span><span>Quantité</span><span>Total</span><span /></div>
          <AnimatePresence>
            {items.map((i) => (
              <motion.div key={i.key} className="cart-row" layout exit={{ opacity: 0, x: -40 }}>
                <div className="cart-prod">
                  <Link to={`/produit/${i.slug}`}><img src={img(i.image, 240)} alt="" /></Link>
                  <div><Link to={`/produit/${i.slug}`}><b>{i.name}</b></Link>{i.variant && <small>{i.variant}</small>}<small>{money(i.price)}</small></div>
                </div>
                <div className="qty">
                  <button onClick={() => setQty(i.key, i.qty - 1)} aria-label="Moins"><Minus size={13} /></button>
                  <span>{i.qty}</span>
                  <button onClick={() => setQty(i.key, i.qty + 1)} aria-label="Plus"><Plus size={13} /></button>
                </div>
                <b>{money(i.price * i.qty)}</b>
                <button className="icon-link" onClick={() => remove(i.key)} aria-label="Retirer"><X size={16} /></button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <aside className="summary">
          <h3>Récapitulatif</h3>
          <div className="row"><span>Sous-total</span><span>{money(total)}</span></div>
          {coupon.discount > 0 && <div className="row discount"><span>Code {coupon.result?.code}</span><span>−{money(coupon.discount)}</span></div>}
          <div className="row"><span>Livraison</span><span>{shipping ? money(shipping) : 'Offerte'}</span></div>
          {shipping > 0 && settings.freeshipping > 0 && <small className="muted">Encore {money(settings.freeshipping - total)} pour la livraison offerte.</small>}
          <CouponField coupon={coupon} />
          <div className="row total"><span>Total</span><span>{money(grand)}</span></div>
          <Link to="/commande" className="btn btn-dark">Passer la commande <ArrowRight size={14} /></Link>
          <small className="muted">Paiement à la livraison ou par mobile money.</small>
        </aside>
      </div>
    </div>
  );
}
