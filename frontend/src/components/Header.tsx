import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Headphones, LayoutGrid, Menu, Percent, Search, ShoppingBag, Sparkles, X, Zap } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { useMarketing } from '../context/MarketingContext';
import { useApi } from '../utils/useApi';
import type { Category } from '../types';
import CategoryIcon from './CategoryIcon';
import Countdown from './Countdown';

export default function Header() {
  const { count, setOpen: openCart } = useCart();
  const { settings } = useSettings();
  const { data: mk } = useMarketing();
  const { data: categories } = useApi<Category[]>('Catalog|categories');
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const cat = new URLSearchParams(location.search).get('cat');

  useEffect(() => { setMenu(false); setMega(false); setMobileSearch(false); }, [location.pathname, location.search]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/boutique${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  const flash = mk.flash;
  const searchForm = (
    <form className="hsearch" onSubmit={submit} role="search">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un article, une marque, un rayon…" aria-label="Rechercher" />
      {q && <button type="button" onClick={() => setQ('')} aria-label="Effacer"><X size={14} /></button>}
      <button type="submit" className="hsearch-go" aria-label="Lancer la recherche"><Search size={16} /></button>
    </form>
  );

  return (
    <>
      {(flash || settings.announcement) && (
        <div className="topbar">
          {flash ? (
            <Link to={`/boutique?promo=${flash.id}`}><Zap size={13} /> {flash.name} : <b>-{flash.percent} %</b> · se termine dans <Countdown end={flash.dtend} compact /></Link>
          ) : <span>{settings.announcement}</span>}
        </div>
      )}
      <header className="header">
        <div className="header-main">
          <div className="header-row container">
            <button className="icon-link only-mobile" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <X size={20} /> : <Menu size={20} />}</button>
            <Link to="/" className="logo" aria-label={`${settings.storename || 'Digital Store'} — accueil`}>
              <img src="/logo-mark.png" alt="" />
              <span>Digital <em>store</em></span>
            </Link>
            <div className="only-desktop hsearch-wrap">{searchForm}</div>
            <div className="header-actions">
              <button className="icon-link only-mobile" onClick={() => setMobileSearch(!mobileSearch)} aria-label="Rechercher"><Search size={19} /></button>
              <NavLink to="/contact" className="hlink only-desktop"><Headphones size={18} /><span><small>Besoin d’aide ?</small>Contact</span></NavLink>
              <button className="cart-btn" onClick={() => openCart(true)} aria-label={`Panier, ${count} article(s)`}>
                <ShoppingBag size={18} /><span className="only-desktop">Panier</span>{count > 0 && <span className="cart-count">{count}</span>}
              </button>
            </div>
          </div>
        </div>

        <nav className="subnav only-desktop" onMouseLeave={() => setMega(false)}>
          <div className="container subnav-row">
            <button className={`subnav-all ${mega ? 'open' : ''}`} onClick={() => setMega(!mega)} onMouseEnter={() => setMega(true)}><LayoutGrid size={15} /> Rayons <ChevronDown size={14} /></button>
            <NavLink to="/boutique?sale=1" className={() => (location.search.includes('sale=1') ? 'active promo' : 'promo')}><Percent size={15} /> Promos</NavLink>
            <NavLink to="/boutique?sort=new" className={() => (location.search.includes('sort=new') ? 'active' : '')}><Sparkles size={15} /> Nouveautés</NavLink>
            <span className="subnav-sep" />
            {categories?.map((c) => <Link key={c.id} to={`/boutique?cat=${c.slug}`} className={cat === c.slug ? 'active' : ''}><CategoryIcon name={c.icon} size={14} /> {c.name}</Link>)}
          </div>
          <AnimatePresence>
            {mega && (
              <motion.div className="mega" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
                <div className="container mega-grid">
                  {categories?.map((c, i) => (
                    <Link key={c.id} to={`/boutique?cat=${c.slug}`} className="mega-item">
                      <span className={`mega-icon tint-${i % 9}`}><CategoryIcon name={c.icon} size={18} /></span>
                      <span><b>{c.name}</b><small>{c.countproducts} articles</small></span>
                    </Link>
                  ))}
                  <Link to="/boutique" className="mega-item all"><span><b>Toute la boutique</b><small>Voir tous les articles →</small></span></Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>

        <AnimatePresence>
          {mobileSearch && (
            <motion.div className="mobile-search only-mobile" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}>
              <div className="container">{searchForm}</div>
            </motion.div>
          )}
          {menu && (
            <motion.nav className="mobile-nav" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
              <div className="container">
                <div className="mobile-links">
                  <Link to="/boutique">Toute la boutique</Link>
                  <Link to="/boutique?sort=new">Nouveautés</Link>
                  <Link to="/boutique?sale=1" className="promo">Promos</Link>
                </div>
                <div className="mobile-cats">
                  {categories?.map((c) => (
                    <Link key={c.id} to={`/boutique?cat=${c.slug}`}><span className="mega-icon"><CategoryIcon name={c.icon} size={16} /></span>{c.name}</Link>
                  ))}
                </div>
                <div className="mobile-links small">
                  <Link to="/a-propos">À propos</Link>
                  <Link to="/contact">Contact & aide</Link>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
