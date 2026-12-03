import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Gift, MessageCircle } from 'lucide-react';
import { useApi } from '../utils/useApi';
import { useSettings } from '../context/SettingsContext';
import { useMarketing } from '../context/MarketingContext';
import type { Category, Product } from '../types';
import { img } from '../utils/format';
import ProductCard from '../components/ProductCard';
import HeroSlider from '../components/HeroSlider';
import FlashDeals from '../components/FlashDeals';
import CategoryIcon from '../components/CategoryIcon';
import PerkIcon from '../components/PerkIcon';
import { fill, type SectionId } from '../siteContent';
import { money } from '../utils/format';

const ease = [0.16, 1, 0.3, 1] as const;

/** Titre de section : le texte monte et un trait au dégradé du logo se dessine dessous. */
function Title({ children }: { children: React.ReactNode }) {
  return (
    <motion.h2 className="hm-title" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease }}>
      {children}
      <motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.25, ease }} />
    </motion.h2>
  );
}

const MotionLink = motion.create(Link);
const tileV = { hide: { opacity: 0, x: 40 }, show: { opacity: 1, x: 0, transition: { duration: 0.7, ease } } };

const QUERIES = {
  new: { sort: 'new' },
  popular: { sort: 'popular' },
  sale: { sale: true, sort: 'popular' },
} as const;

function StaticHero() {
  const { settings } = useSettings();
  return (
    <section className="slider theme-blue">
      <div className="slide">
        {settings.heroimage && <img className="slide-img" src={img(settings.heroimage, 1400)} alt="" />}
        <div className="slide-text">
          <h2>{settings.herotitle}</h2>
          <p>{settings.herosubtitle}</p>
          <Link to="/boutique" className="btn btn-light">{settings.herocta || 'Découvrir'} <ArrowRight size={14} /></Link>
        </div>
      </div>
    </section>
  );
}

/** Accueil : sections dans l'ordre et avec les textes choisis dans Admin → Site public. */
export default function Home() {
  const { settings, site } = useSettings();
  const H = site.home;
  const { data: mk, ready } = useMarketing();
  const { data: categories } = useApi<Category[]>('Catalog|categories');
  const tabs = H.products.tabs.filter((t) => t.on);
  const [tabKey, setTab] = useState<string>('');
  const tab = tabs.find((t) => t.key === tabKey) || tabs[0];
  const count = Math.max(1, Math.min(30, H.products.count || 10));
  const { data: all } = useApi<Product[]>('Catalog|products', { ...QUERIES[tab?.key || 'new'], limit: count + 10 });
  const flashIds = new Set((mk.flash?.products || []).map((p) => p.id));
  const products = all?.filter((p) => !flashIds.has(p.id)).slice(0, count);
  const W = H.tiles.welcome, WA = H.tiles.whatsapp;
  const code = W.code || mk.popup?.code || mk.slides.find((s) => s.code)?.code;
  const vars = { livraison: money(settings.freeshipping), frais: money(settings.shippingfee) };
  const sideOn = WA.on || W.on;

  const sections: Record<SectionId, () => React.ReactNode> = {
    hero: () => (
      <section key="hero" className={`container hm-hero ${sideOn ? '' : 'solo'}`}>
        <div className="hm-main">{ready ? (mk.slides.length ? <HeroSlider slides={mk.slides} /> : <StaticHero />) : <div className="skeleton hm-skel" />}</div>
        {sideOn && (
          <motion.div className="hm-side" initial="hide" animate="show" variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } }}>
            {WA.on && (
              <MotionLink variants={tileV} to="/contact" className="hm-tile orange" onClick={(e) => { if (settings.whatsapp) { e.preventDefault(); window.open(`https://wa.me/${settings.whatsapp}`, '_blank'); } }}>
                <span className="hm-tile-ico"><MessageCircle size={18} /></span>
                {WA.small && <small>{WA.small}</small>}
                <b>{WA.title}</b>
                <span className="hm-tile-phone">{settings.phone}</span>
                <span className="hm-tile-go">{WA.cta} <ArrowRight size={13} /></span>
              </MotionLink>
            )}
            {W.on && (
              <MotionLink variants={tileV} to={W.url || '/boutique'} className="hm-tile navy">
                <span className="hm-tile-ico"><Gift size={18} /></span>
                {W.small && <small>{W.small}</small>}
                <b>{W.title}{code && <> <em>{code}</em></>}</b>
                <span className="hm-tile-go">{W.cta} <ArrowRight size={13} /></span>
              </MotionLink>
            )}
          </motion.div>
        )}
      </section>
    ),
    perks: () => H.perks.length > 0 && (
      <section key="perks" className="container hm-perks" style={{ ["--n" as string]: H.perks.length } as React.CSSProperties}>
        {H.perks.map((p, i) => <div key={i}><PerkIcon name={p.icon} /><span><b>{fill(p.title, vars)}</b>{p.text && fill(p.text, vars)}</span></div>)}
      </section>
    ),
    categories: () => (
      <section key="categories" className="container hm-block">
        <div className="hm-head"><Title>{H.categories.title}</Title>{H.categories.link && <Link to="/boutique" className="link-arrow">{H.categories.link} <ArrowRight size={14} /></Link>}</div>
        <div className="hm-cats">
          {categories?.map((c, i) => (
            <MotionLink key={c.id} to={`/boutique?cat=${c.slug}`} className={`hm-cat tint-${i % 9}`} initial={{ opacity: 0, y: 24, rotate: -2 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.05, ease }}>
              <span className="hm-cat-img">{c.image && <img src={img(c.image, 300)} alt="" loading="lazy" />}</span>
              <span className="hm-cat-ico"><CategoryIcon name={c.icon} size={14} /></span>
              <b>{c.name}</b>
            </MotionLink>
          ))}
        </div>
      </section>
    ),
    flash: () => mk.flash && <FlashDeals key="flash" flash={mk.flash} />,
    products: () => tab && (
      <section key="products" className="container hm-block">
        <div className="hm-head">
          <div className="hm-tabs">
            {tabs.map((t) => <button key={t.key} className={tab.key === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>{t.label}</button>)}
          </div>
          {H.products.link && <Link to="/boutique" className="link-arrow">{H.products.link} <ArrowRight size={14} /></Link>}
        </div>
        <div className="product-grid five">
          {!products && Array.from({ length: count }).map((_, i) => <div key={i} className="skeleton card-skeleton" />)}
          {products?.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>
    ),
  };

  return <div className="home">{H.sections.filter((x) => x.on).map((x) => sections[x.id]?.())}</div>;
}
