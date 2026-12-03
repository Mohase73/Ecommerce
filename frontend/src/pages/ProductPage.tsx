import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, MessageCircle, Minus, Plus, Star, Zap } from 'lucide-react';
import { useApi } from '../utils/useApi';
import type { Product, Variant } from '../types';
import { discount, img, money, waLink } from '../utils/format';
import { useCart, variantLabel } from '../context/CartContext';
import { fill } from '../siteContent';
import { useSettings } from '../context/SettingsContext';
import ProductCard from '../components/ProductCard';
import Countdown from '../components/Countdown';

function Accordion({ title, children, open: initial = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="acc">
      <button className="acc-head" onClick={() => setOpen(!open)}>{title}<ChevronDown size={16} className={open ? 'rot' : ''} /></button>
      <AnimatePresence initial={false}>
        {open && <motion.div className="acc-body" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}><div>{children}</div></motion.div>}
      </AnimatePresence>
    </div>
  );
}

export default function ProductPage() {
  const { slug = '' } = useParams();
  const { data: p, loading, error } = useApi<Product>('Catalog|product', { slug });
  const { settings, site } = useSettings();
  const { add } = useCart();
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [hint, setHint] = useState('');

  const variants = p?.variants || [];
  const sizes = useMemo(() => Array.from(new Set(variants.map((v) => v.size).filter(Boolean))) as string[], [variants]);
  const colors = useMemo(() => {
    const map = new Map<string, string>();
    variants.forEach((v) => v.color && map.set(v.color, v.colorhex || '#ddd'));
    return Array.from(map.entries());
  }, [variants]);

  useEffect(() => {
    setActive(0); setQty(1); setSize(null); setHint('');
    setColor(null);
  }, [slug]);

  useEffect(() => {
    if (colors.length === 1) setColor(colors[0][0]);
    if (sizes.length === 0 && colors.length === 0) return;
  }, [colors, sizes]);

  const selected: Variant | null = useMemo(() => {
    if (!variants.length) return null;
    return variants.find((v) => (sizes.length ? v.size === size : true) && (colors.length ? v.color === color : true)) || null;
  }, [variants, size, color, sizes.length, colors.length]);

  if (loading) return <div className="container section"><div className="product-skeleton skeleton" /></div>;
  if (error || !p)
    return (
      <div className="container section empty">
        <h3>Produit introuvable</h3>
        <Link to="/boutique" className="btn btn-dark">Retour à la boutique</Link>
      </div>
    );

  const gallery = p.gallery?.length ? p.gallery : [p.image];
  const price = selected?.price ?? p.price;
  const off = discount(price, p.oldprice);
  const stock = variants.length ? (selected ? selected.stock : null) : p.stock;
  const stockOf = (s: string | null, c: string | null) => variants.filter((v) => (s ? v.size === s : true) && (c ? v.color === c : true)).reduce((n, v) => n + v.stock, 0);

  const addToCart = (buyNow = false) => {
    if (variants.length && !selected) {
      setHint(sizes.length && !size ? 'Choisissez une taille' : 'Choisissez une couleur');
      return;
    }
    if (!stock) return;
    add(p, selected, qty, buyNow);
  };

  const wa = waLink(settings.whatsapp, `Bonjour ${settings.storename}, je suis intéressé(e) par : ${p.name}${selected ? ' (' + variantLabel(selected) + ')' : ''} — ${money(price)}`);

  return (
    <div className="container section pd">
      <nav className="crumbs"><Link to="/">Accueil</Link> / <Link to={`/boutique?cat=${p.categoryslug}`}>{p.categoryname}</Link> / <span>{p.name}</span></nav>
      <div className="pd-grid">
        <div className="pd-gallery">
          <div className="pd-thumbs">
            {gallery.map((g, i) => (
              <button key={g + i} className={i === active ? 'active' : ''} onClick={() => setActive(i)} aria-label={`Image ${i + 1}`}><img src={img(g, 160)} alt="" /></button>
            ))}
          </div>
          <div className="pd-main">
            <AnimatePresence mode="wait">
              <motion.img key={active} src={img(gallery[active], 1100)} alt={p.name} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />
            </AnimatePresence>
            {off > 0 && <span className="badge badge-sale">-{off}%</span>}
          </div>
        </div>

        <div className="pd-info">
          <span className="kicker"><Link to={`/boutique?cat=${p.categoryslug}`}>{p.categoryname}</Link>{p.brand && <> · {p.brand}</>}</span>
          <h1>{p.name}</h1>
          <div className="pd-rating"><Star size={13} /> {p.rating.toFixed(1)} <span className="muted">· {p.countreviews} avis</span></div>
          <div className="pd-price">
            <span className={off ? 'sale' : ''}>{money(price)}</span>
            {off > 0 && <s>{money(p.oldprice!)}</s>}
          </div>
          {p.promoid && p.promoend && (
            <Link to={`/boutique?promo=${p.promoid}`} className={`pd-promo ${p.promokind === 'flash' ? 'flash' : ''}`}>
              <Zap size={14} /> <b>{p.promoname}</b> · -{p.promopercent} % · se termine dans <Countdown end={p.promoend} compact />
            </Link>
          )}
          <p className="pd-summary">{p.summary}</p>

          {colors.length > 0 && (
            <div className="opt">
              <div className="opt-head">Couleur <b>{color || ''}</b></div>
              <div className="opt-row">
                {colors.map(([c, hex]) => (
                  <button key={c} className={`color-dot ${color === c ? 'active' : ''} ${stockOf(size, c) ? '' : 'out'}`} style={{ background: hex }} onClick={() => { setColor(c); setHint(''); }} aria-label={c} title={c} />
                ))}
              </div>
            </div>
          )}

          {sizes.length > 0 && (
            <div className="opt">
              <div className="opt-head">Taille <b>{size || ''}</b></div>
              <div className="opt-row">
                {sizes.map((s) => {
                  const n = stockOf(s, colors.length ? color : null);
                  return <button key={s} className={`size ${size === s ? 'active' : ''} ${n ? '' : 'out'}`} disabled={!n} onClick={() => { setSize(s); setHint(''); }}>{s}</button>;
                })}
              </div>
            </div>
          )}

          <p className={`stock ${stock === null ? '' : stock > 0 ? 'in' : 'out'}`}>
            {stock === null ? 'Sélectionnez vos options' : stock <= 0 ? 'Épuisé dans cette option' : stock <= 5 ? `Plus que ${stock} en stock` : 'En stock · expédié sous 24 h'}
          </p>

          <div className="pd-actions">
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Moins"><Minus size={13} /></button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(stock || 99, qty + 1))} aria-label="Plus"><Plus size={13} /></button>
            </div>
            <button className="btn xc-go" disabled={stock === 0} onClick={() => addToCart(true)}>{site.product.buyNow}</button>
            <button className="btn btn-ghost" disabled={stock === 0} onClick={() => addToCart()}>{site.product.addToCart}</button>
            <a className="btn btn-ghost icon-only" href={wa} target="_blank" rel="noreferrer" aria-label="Commander sur WhatsApp" title="Commander sur WhatsApp"><MessageCircle size={15} /></a>
          </div>
          {hint && <p className="err small">{hint}</p>}

          <div className="accs">
            <Accordion title="Description" open><p>{p.description}</p>{p.sku && <p className="muted small">Réf. {selected?.sku || p.sku}</p>}</Accordion>
            <Accordion title="Livraison & paiement"><p>{fill(site.product.shipping, { livraison: money(settings.freeshipping), frais: money(settings.shippingfee) })}</p></Accordion>
            <Accordion title="Retours"><p>{site.product.returns}</p></Accordion>
          </div>
        </div>
      </div>

      {!!p.related?.length && (
        <section className="section">
          <div className="sec-head"><span className="kicker">Dans le même esprit</span><h2>Vous aimerez aussi</h2></div>
          <div className="product-grid">{p.related.map((r, i) => <ProductCard key={r.id} product={r} index={i} />)}</div>
        </section>
      )}
    </div>
  );
}
