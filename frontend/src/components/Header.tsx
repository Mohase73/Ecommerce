import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Headphones, LayoutGrid, Menu, Percent, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { useApi } from '../utils/useApi';
import type { Category } from '../types';
import CategoryIcon from './CategoryIcon';

export default function Header() {
  const { count, setOpen: openCart } = useCart();
  const { settings, site } = useSettings();
  const h = site.header;
  const { data: categories } = useApi<Category[]>('Catalog|categories');
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => { setMenu(false); setMega(false); setMobileSearch(false); }, [location.pathname, location.search]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/boutique${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  const searchForm = (
    <form className="hsearch" onSubmit={submit} role="search">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={h.search} aria-label="Rechercher" />
      {q && <button type="button" onClick={() => setQ('')} aria-label="Effacer"><X size={14} /></button>}
      <button type="submit" className="hsearch-go" aria-label="Lancer la recherche"><Search size={16} /></button>
    </form>
  );

  return (
    <>
      {settings.announcement && location.pathname !== '/' && <div className="topbar"><span>{settings.announcement}</span></div>}
      <header className="header">
        <div className="header-main">
          <div className="header-row container">
            <button className="icon-link only-mobile" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <X size={20} /> : <Menu size={20} />}</button>
            <Link to="/" className="logo" aria-label={`${settings.storename || 'Digital Store'} — accueil`}>
              {site.brand.logo && <img src={site.brand.logo} alt="" />}
              <span>{site.brand.name1} <em>{site.brand.name2}</em></span>
            </Link>
            <button className={`hcats only-desktop ${mega ? 'open' : ''}`} onClick={() => setMega(!mega)} aria-expanded={mega}><LayoutGrid size={15} /> {h.menuLabel} <ChevronDown size={14} /></button>
            <div className="only-desktop hsearch-wrap">{searchForm}</div>
            <div className="header-actions">
              <button className="icon-link only-mobile" onClick={() => setMobileSearch(!mobileSearch)} aria-label="Rechercher"><Search size={19} /></button>
              {h.promos && <NavLink to="/boutique?sale=1" className="hlink only-desktop"><Percent size={18} /><span>{h.promosSmall && <small>{h.promosSmall}</small>}{h.promosLabel}</span></NavLink>}
              {h.contact && <NavLink to="/contact" className="hlink only-desktop"><Headphones size={18} /><span>{h.contactSmall && <small>{h.contactSmall}</small>}{h.contactLabel}</span></NavLink>}
              <button className="cart-btn" onClick={() => openCart(true)} aria-label={`Panier, ${count} article(s)`}>
                <ShoppingBag size={18} /><span className="only-desktop">Panier</span>{count > 0 && <span className="cart-count">{count}</span>}
              </button>
            </div>
          </div>
        </div>
        <div className="mega-wrap only-desktop" onMouseLeave={() => setMega(false)}>
          <AnimatePresence>
            {mega && (
              <motion.div className="mega" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}>
                <div className="container mega-grid">
                  {categories?.map((c, i) => (
                    <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                      <Link to={`/boutique?cat=${c.slug}`} className="mega-item">
                        <span className="mega-icon"><CategoryIcon name={c.icon} size={18} /></span>
                        <span><b>{c.name}</b><small>{c.countproducts} articles</small></span>
                      </Link>
                    </motion.div>
                  ))}
                  <Link to="/boutique?sort=new" className="mega-item"><span className="mega-icon"><Sparkles size={18} /></span><span><b>Nouveautés</b></span></Link>
                  <Link to="/boutique" className="mega-item all"><span><b>Toute la boutique →</b></span></Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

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
