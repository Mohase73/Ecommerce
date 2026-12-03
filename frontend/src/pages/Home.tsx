import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Gift, RotateCcw, ShieldCheck, Truck, Wallet, Zap } from 'lucide-react';
import { useApi } from '../utils/useApi';
import { useSettings } from '../context/SettingsContext';
import { useMarketing } from '../context/MarketingContext';
import type { Category, Product } from '../types';
import { img } from '../utils/format';
import ProductCard from '../components/ProductCard';
import HeroSlider from '../components/HeroSlider';
import Countdown from '../components/Countdown';
import CategoryIcon from '../components/CategoryIcon';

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

const TABS = [
  { key: 'new', label: 'Nouveautés', query: { sort: 'new', limit: 10 } },
  { key: 'popular', label: 'Meilleures ventes', query: { sort: 'popular', limit: 10 } },
  { key: 'sale', label: 'Bonnes affaires', query: { sale: true, sort: 'popular', limit: 10 } },
] as const;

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

export default function Home() {
  const { settings } = useSettings();
  const { data: mk, ready } = useMarketing();
  const { data: categories } = useApi<Category[]>('Catalog|categories');
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('new');
  const current = TABS.find((t) => t.key === tab)!;
  const { data: products } = useApi<Product[]>('Catalog|products', current.query);
  const sale = mk.promotions.find((p) => p.kind !== 'flash');
  const code = mk.popup?.code || mk.slides.find((s) => s.code)?.code;

  return (
    <div className="home">
      {/* 1. Bannière + deux tuiles d'offres */}
      <section className="container hm-hero">
        <div className="hm-main">{ready ? (mk.slides.length ? <HeroSlider slides={mk.slides} /> : <StaticHero />) : <div className="skeleton hm-skel" />}</div>
        <motion.div className="hm-side" initial="hide" animate="show" variants={{ show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } }}>
          {mk.flash ? (
            <MotionLink variants={tileV} to={`/boutique?promo=${mk.flash.id}`} className="hm-tile orange">
              <span className="hm-tile-ico"><Zap size={18} /></span>
              <small>Vente flash</small>
              <b>Jusqu’à -{mk.flash.percent} %</b>
              <Countdown end={mk.flash.dtend} compact />
              <span className="hm-tile-go">J’en profite <ArrowRight size={13} /></span>
            </MotionLink>
          ) : (
            <MotionLink variants={tileV} to="/boutique?sale=1" className="hm-tile orange">
              <span className="hm-tile-ico"><Zap size={18} /></span><small>Bonnes affaires</small><b>Les promos du moment</b>
              <span className="hm-tile-go">Voir <ArrowRight size={13} /></span>
            </MotionLink>
          )}
          <MotionLink variants={tileV} to="/boutique" className="hm-tile navy">
            <span className="hm-tile-ico"><Gift size={18} /></span>
            <small>Nouveau client ?</small>
            <b>{code ? <>-10 % avec le code <em>{code}</em></> : 'Livraison offerte dès 50 000 FCFA'}</b>
            <span className="hm-tile-go">Commencer mes achats <ArrowRight size={13} /></span>
          </MotionLink>
        </motion.div>
      </section>

      {/* 2. Avantages */}
      <section className="container hm-perks">
        <div><Truck size={20} /><span><b>Livraison 24 h</b>Offerte dès {Number(settings.freeshipping || 50000).toLocaleString('fr-FR')} F</span></div>
        <div><Wallet size={20} /><span><b>Paiement à la livraison</b>Espèces ou mobile money</span></div>
        <div><RotateCcw size={20} /><span><b>Retours sous 7 jours</b>Simples et rapides</span></div>
        <div><ShieldCheck size={20} /><span><b>Qualité garantie</b>Articles neufs et vérifiés</span></div>
      </section>

      {/* 3. Rayons en couleurs */}
      <section className="container hm-block">
        <div className="hm-head"><Title>Achetez par rayon</Title><Link to="/boutique" className="link-arrow">Toute la boutique <ArrowRight size={14} /></Link></div>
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

      {/* 4. Vente flash */}
      {mk.flash && (
        <section className="container hm-block">
          <div className="hm-flash">
            <div className="hm-flash-head">
              <h2><Zap size={22} className="hm-zap" /> {mk.flash.name}</h2>
              <div className="hm-flash-timer"><span>Se termine dans</span><Countdown end={mk.flash.dtend} /></div>
              <Link to={`/boutique?promo=${mk.flash.id}`} className="btn btn-light btn-shine">Tout voir <ArrowRight size={14} /></Link>
            </div>
            <div className="product-rail">
              {mk.flash.products?.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {/* 5. Produits par onglets */}
      <section className="container hm-block">
        <div className="hm-head">
          <div className="hm-tabs">
            {TABS.map((t) => <button key={t.key} className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>{t.label}</button>)}
          </div>
          <Link to="/boutique" className="link-arrow">Voir plus <ArrowRight size={14} /></Link>
        </div>
        <div className="product-grid five">
          {!products && Array.from({ length: 10 }).map((_, i) => <div key={i} className="skeleton card-skeleton" />)}
          {products?.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      {/* 6. Deux bannières colorées */}
      <section className="container hm-block hm-duo">
        {sale ? (
          <Link to={`/boutique?promo=${sale.id}`} className="hm-promo blue">
            <small>Offre en cours · fin dans <Countdown end={sale.dtend} compact /></small>
            <b>-{sale.percent} %</b><h3>{sale.name}</h3>
            <span className="btn btn-light">J’en profite <ArrowRight size={14} /></span>
          </Link>
        ) : (
          <Link to="/boutique?sale=1" className="hm-promo blue"><small>Bonnes affaires</small><b>Promos</b><h3>Toutes les réductions</h3><span className="btn btn-light">Voir <ArrowRight size={14} /></span></Link>
        )}
        <Link to="/boutique?sort=new" className="hm-promo yellow">
          <small>Chaque semaine</small>
          <b>Nouveautés</b>
          <h3>Mode, maison, beauté, sport et high-tech</h3>
          <span className="btn btn-dark">Découvrir <ArrowRight size={14} /></span>
        </Link>
      </section>
    </div>
  );
}
