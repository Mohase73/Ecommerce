import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { img, money } from '../utils/format';

export default function CartDrawer() {
  const { items, total, open, setOpen, setQty, remove } = useCart();
  const { settings } = useSettings();
  const left = settings.freeshipping - total;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="drawer-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside className="drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.35, ease: [0.22, 1, 0.36, 1] }} aria-label="Panier">
            <div className="drawer-head">
              <h3>Panier <span className="muted">({items.length})</span></h3>
              <button className="icon-link" onClick={() => setOpen(false)} aria-label="Fermer"><X size={20} /></button>
            </div>
            {settings.freeshipping > 0 && items.length > 0 && (
              <div className="ship-note">
                {left > 0 ? <>Plus que <b>{money(left)}</b> pour la livraison offerte</> : <>La livraison est offerte 🎉</>}
                <div className="bar"><span style={{ width: `${Math.min(100, (total / settings.freeshipping) * 100)}%` }} /></div>
              </div>
            )}
            <div className="drawer-items">
              {!items.length && <p className="muted center">Votre panier est vide.</p>}
              {items.map((i) => (
                <div key={i.key} className="line">
                  <Link to={`/produit/${i.slug}`} onClick={() => setOpen(false)}><img src={img(i.image, 200)} alt="" /></Link>
                  <div className="line-info">
                    <b>{i.name}</b>
                    {i.variant && <small>{i.variant}</small>}
                    <div className="line-foot">
                      <div className="qty">
                        <button onClick={() => setQty(i.key, i.qty - 1)} aria-label="Moins"><Minus size={13} /></button>
                        <span>{i.qty}</span>
                        <button onClick={() => setQty(i.key, i.qty + 1)} aria-label="Plus"><Plus size={13} /></button>
                      </div>
                      <button className="link-muted" onClick={() => remove(i.key)}>Retirer</button>
                    </div>
                  </div>
                  <span className="line-price">{money(i.price * i.qty)}</span>
                </div>
              ))}
            </div>
            {items.length > 0 && (
              <div className="drawer-foot">
                <div className="row"><span>Sous-total</span><b>{money(total)}</b></div>
                <small className="muted">Livraison calculée à l’étape suivante.</small>
                <div className="drawer-actions">
                  <Link to="/panier" className="btn btn-ghost" onClick={() => setOpen(false)}>Voir le panier</Link>
                  <Link to="/commande" className="btn btn-dark" onClick={() => setOpen(false)}>Commander</Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
