import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, X } from 'lucide-react';
import { useMarketing } from '../context/MarketingContext';
import { apiRequest } from '../api/client';
import { img } from '../utils/format';

/** Pop-up promo géré depuis l'admin (Marketing → Bannières). Affiché une seule fois par visiteur. */
export default function PromoPopup() {
  const { data } = useMarketing();
  const popup = data.popup;
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { pathname } = useLocation();
  const key = popup ? `ds_popup_${popup.id}` : '';

  useEffect(() => {
    if (!popup || localStorage.getItem(key) || pathname.startsWith('/commande')) return;
    const t = setTimeout(() => setOpen(true), Math.max(1, popup.delay ?? 5) * 1000);
    return () => clearTimeout(t);
  }, [popup, key, pathname]);

  const close = () => { setOpen(false); localStorage.setItem(key, '1'); };

  const copy = async () => {
    if (!popup?.code) return;
    try { await navigator.clipboard.writeText(popup.code); } catch { /* clipboard not available */ }
    setCopied(true);
  };

  return (
    <AnimatePresence>
      {open && popup && (
        <motion.div className="popup-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div className={`popup ${popup.image ? 'with-img' : ''}`} role="dialog" aria-label={popup.title} initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
            {popup.image && <img src={img(popup.image, 700)} alt="" />}
            <div className="popup-body">
              <button className="icon-link popup-close" onClick={close} aria-label="Fermer"><X size={18} /></button>
              <h3>{popup.title}</h3>
              {popup.subtitle && <p>{popup.subtitle}</p>}
              {popup.code && (
                <button className="popup-code" onClick={copy}>
                  <span>{popup.code}</span>{copied ? <><Check size={14} /> Copié</> : <><Copy size={14} /> Copier</>}
                </button>
              )}
              {popup.cta && popup.url && (
                <Link to={popup.url} className="btn btn-dark" onClick={() => { apiRequest('Marketing|click', { id: popup.id }).catch(() => null); close(); }}>{popup.cta}</Link>
              )}
              <button className="link-muted" onClick={close}>Non merci</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
