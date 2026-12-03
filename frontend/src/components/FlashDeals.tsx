import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Plus, Zap } from 'lucide-react';
import type { MarketingPublic, Product } from '../types';
import { discount, img, money } from '../utils/format';
import { useCart } from '../context/CartContext';
import Countdown from './Countdown';
import { useSettings } from '../context/SettingsContext';
import { fill } from '../siteContent';

const ease = [0.16, 1, 0.3, 1] as const;
const MotionLink = motion.create(Link);
const DELAY = 5000;

/** Part déjà vendue (0–100) : ventes / (ventes + stock), bornée pour rester lisible. */
function soldPct(p: Product) {
  const sold = p.countsold || 0;
  const total = sold + Math.max(p.stock, 0);
  return total ? Math.min(96, Math.max(12, Math.round((sold / total) * 100))) : 40;
}

/** Section « Vente flash » : bandeau défilant, grand compte à rebours, produit vedette qui change tout seul, vignettes. */
export default function FlashDeals({ flash }: { flash: NonNullable<MarketingPublic['flash']> }) {
  const F = useSettings().site.home.flash;
  const { add } = useCart();
  const navigate = useNavigate();
  const items = (flash.products || []).slice(0, Math.max(2, Math.min(10, F.count || 6)));
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return;
    const t = setTimeout(() => setI((v) => (v + 1) % items.length), DELAY);
    return () => clearTimeout(t);
  }, [i, paused, items.length]);

  if (!items.length) return null;
  const p = items[i % items.length];
  const off = discount(p.price, p.oldprice);
  const pct = soldPct(p);
  const hasVariants = (p.countvariants || 0) > 0;
  const ticker = items.map((x) => `${x.name} -${discount(x.price, x.oldprice)} %`);

  return (
    <section className="container hm-block">
      <motion.div className="fx" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.8, ease }}>
        {/* 1. Bandeau défilant */}
        <div className="fx-ticker" aria-hidden>
          <div className="fx-ticker-track">
            {[0, 1].map((k) => <span key={k}>{ticker.map((t, j) => <em key={j}><Zap size={12} /> {t}</em>)}</span>)}
          </div>
        </div>

        {/* 2. Titre + compte à rebours */}
        <div className="fx-head">
          <div>
            <span className="fx-tag"><Zap size={13} /> {F.tag} · -{flash.percent} %</span>
            <h2>{flash.name}</h2>
            {F.text && <p>{fill(F.text, { n: flash.products?.length || items.length })}</p>}
          </div>
          <div className="fx-clock">
            <small>Fin dans</small>
            <Countdown end={flash.dtend} />
            <Link to={`/boutique?promo=${flash.id}`} className="btn btn-light btn-shine">{F.cta} <ArrowRight size={14} /></Link>
          </div>
        </div>

        {/* 3. Produit vedette */}
        <div className="fx-stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <AnimatePresence mode="wait">
              <MotionLink key={p.id} to={`/produit/${p.slug}`} className="fx-media" initial="in" animate="show" exit="out">
                <motion.img src={img(p.image, 900)} alt={p.name} variants={{ in: { opacity: 0, scale: 1.12, rotate: -2 }, show: { opacity: 1, scale: 1, rotate: 0, transition: { duration: 0.8, ease } }, out: { opacity: 0, scale: 0.94, transition: { duration: 0.3 } } }} />
                {off > 0 && <motion.span className="fx-off" variants={{ in: { scale: 0, rotate: -40 }, show: { scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 260, damping: 14, delay: 0.25 } }, out: { scale: 0 } }}>-{off}<small>%</small></motion.span>}
                <span className="fx-label">{F.star}</span>
              </MotionLink>
          </AnimatePresence>
          <div className="fx-right">
            <AnimatePresence mode="wait">
              <motion.div key={p.id} className="fx-info" initial="in" animate="show" exit="out" variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }}>
                {[
                  <span key="c" className="fx-cat">{p.categoryname}</span>,
                  <Link key="n" to={`/produit/${p.slug}`} className="fx-name">{p.name}</Link>,
                  <div key="p" className="fx-price"><b>{money(p.price)}</b>{p.oldprice ? <s>{money(p.oldprice)}</s> : null}</div>,
                  p.oldprice ? <span key="s" className="fx-save">Vous économisez {money(p.oldprice - p.price)}</span> : null,
                  <div key="b" className="fx-bar"><div><motion.i initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, ease, delay: 0.3 }} /></div><small>{p.stock > 0 && p.stock <= 10 ? <>Plus que <b>{p.stock}</b> en stock</> : <><b>{pct} %</b> déjà vendus</>}</small></div>,
                  <div key="a" className="fx-actions">
                    <button className="btn fx-add" onClick={() => (hasVariants ? navigate(`/produit/${p.slug}`) : add(p))}><Plus size={15} /> {hasVariants ? 'Choisir' : 'Ajouter au panier'}</button>
                    <Link to={`/produit/${p.slug}`} className="fx-more">Voir le produit <ArrowRight size={13} /></Link>
                  </div>,
                ].filter(Boolean).map((el, k) => (
                  <motion.div key={k} variants={{ in: { opacity: 0, x: 30 }, show: { opacity: 1, x: 0, transition: { duration: 0.5, ease } }, out: { opacity: 0, x: -20, transition: { duration: 0.2 } } }}>{el}</motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          {/* 4. Vignettes */}
          <div className={`fx-thumbs ${paused ? 'paused' : ''}`}>
            {items.map((x, k) => (
              <button key={x.id} className={k === i % items.length ? 'active' : ''} onClick={() => setI(k)} aria-label={x.name}>
                <img src={img(x.image, 160)} alt="" loading="lazy" />
                <span>-{discount(x.price, x.oldprice)}%</span>
                {k === i % items.length && <i key={`${x.id}-${i}`} style={{ animationDuration: `${DELAY}ms` }} />}
              </button>
            ))}
          </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
