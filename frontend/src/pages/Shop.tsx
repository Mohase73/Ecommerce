import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, Zap } from 'lucide-react';
import { useApi } from '../utils/useApi';
import type { Category, Product } from '../types';
import ProductCard from '../components/ProductCard';
import CategoryIcon from '../components/CategoryIcon';
import Countdown from '../components/Countdown';
import { useMarketing } from '../context/MarketingContext';

const sorts = [
  { v: 'popular', l: 'Popularité' },
  { v: 'new', l: 'Nouveautés' },
  { v: 'price_asc', l: 'Prix croissant' },
  { v: 'price_desc', l: 'Prix décroissant' },
  { v: 'rating', l: 'Mieux notés' },
];

const prices = [
  { l: 'Tous les prix', min: 0, max: 0 },
  { l: 'Moins de 15 000', min: 0, max: 15000 },
  { l: '15 000 – 50 000', min: 15000, max: 50000 },
  { l: '50 000 – 200 000', min: 50000, max: 200000 },
  { l: 'Plus de 200 000', min: 200000, max: 0 },
];

interface Facets { sizes: string[]; colors: { color: string; hex: string }[] }

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') || '';
  const q = params.get('q') || '';
  const sort = params.get('sort') || 'popular';
  const price = Number(params.get('price') || 0);
  const size = params.get('size') || '';
  const color = params.get('color') || '';
  const sale = params.get('sale') === '1';
  const promo = params.get('promo') || '';
  const { data: mk } = useMarketing();
  const promotion = mk.promotions.find((p) => p.id === promo);
  const [search, setSearch] = useState(q);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => setSearch(q), [q]);

  const { data: categories } = useApi<Category[]>('Catalog|categories');
  const { data: facets } = useApi<Facets>('Catalog|facets', { category: cat });
  const { data: products, loading } = useApi<Product[]>('Catalog|products', {
    category: cat || undefined, search: q || undefined, sort, size: size || undefined, color: color || undefined, sale: sale || undefined, promo: promo || undefined,
    minprice: prices[price]?.min || undefined, maxprice: prices[price]?.max || undefined,
  });

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };

  useEffect(() => {
    if (search === q) return;
    const t = setTimeout(() => set('q', search.trim()), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const current = categories?.find((c) => c.slug === cat);
  const active = [cat && current?.name, size && `Taille ${size}`, color, price ? prices[price].l : '', sale && 'Promos', promotion && promotion.name, q && `« ${q} »`].filter(Boolean) as string[];

  return (
    <div className="shop">
      <section className="container shop-hero">
        <nav className="crumbs"><Link to="/">Accueil</Link> / <Link to="/boutique">Boutique</Link>{current && <> / <span>{current.name}</span></>}</nav>
        <div className="shop-title">
          {current && <span className="shop-icon"><CategoryIcon name={current.icon} size={22} /></span>}
          {promotion && <span className="shop-icon promo"><Zap size={22} /></span>}
          <div>
            <h1>{promotion ? promotion.name : sale ? 'Promotions' : current ? current.name : 'Toute la boutique'}</h1>
            <p>{promotion ? <>-{promotion.percent} % sur la sélection · se termine dans <Countdown end={promotion.dtend} compact /></> : sale ? 'Nos meilleures offres du moment, à saisir vite.' : current ? current.description : 'Mode, maison, beauté, sport, high-tech et bien plus : toute notre sélection.'}</p>
          </div>
        </div>
        <div className="cat-strip">
          <Link to="/boutique" className={`chip ${!cat ? 'active' : ''}`}>Tout</Link>
          {categories?.map((c) => <button key={c.id} className={`chip ${cat === c.slug ? 'active' : ''}`} onClick={() => set('cat', c.slug)}><CategoryIcon name={c.icon} size={14} /> {c.name}</button>)}
        </div>
      </section>

      <div className="container shop-layout">
        <aside className={`filters ${filtersOpen ? 'open' : ''}`}>
          <div className="filters-head">
            <h3>Filtrer</h3>
            <button className="icon-link only-mobile" onClick={() => setFiltersOpen(false)} aria-label="Fermer"><X size={18} /></button>
          </div>
          <div className="filter-block">
            <h4>Prix (FCFA)</h4>
            {prices.map((p, i) => (
              <label key={p.l} className="radio">
                <input type="radio" name="price" checked={price === i} onChange={() => set('price', i ? String(i) : '')} /> {p.l}
              </label>
            ))}
          </div>
          {!!facets?.sizes.length && (
            <div className="filter-block">
              <h4>Taille</h4>
              <div className="size-grid">
                {facets.sizes.map((s) => <button key={s} className={`size ${size === s ? 'active' : ''}`} onClick={() => set('size', size === s ? '' : s)}>{s}</button>)}
              </div>
            </div>
          )}
          {!!facets?.colors.length && (
            <div className="filter-block">
              <h4>Couleur</h4>
              <div className="swatch-list">
                {facets.colors.map((c) => (
                  <button key={c.color} className={`swatch-row ${color === c.color ? 'active' : ''}`} onClick={() => set('color', color === c.color ? '' : c.color)}>
                    <span className="swatch" style={{ background: c.hex || '#ddd' }} /> {c.color}
                  </button>
                ))}
              </div>
            </div>
          )}
          <label className="check-line"><input type="checkbox" checked={sale} onChange={(e) => set('sale', e.target.checked ? '1' : '')} /> Uniquement les promos</label>
        </aside>

        <div className="shop-main">
          <div className="toolbar">
            <div className="search-field">
              <Search size={16} />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher…" aria-label="Rechercher" />
            </div>
            <button className="btn btn-ghost only-mobile" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={14} /> Filtres</button>
            <select value={sort} onChange={(e) => set('sort', e.target.value === 'popular' ? '' : e.target.value)} aria-label="Trier">
              {sorts.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
            </select>
          </div>
          <div className="result-line">
            <span>{loading ? 'Chargement…' : `${products?.length || 0} article(s)`}</span>
            {active.map((a) => <span key={a} className="tag-active">{a}</span>)}
            {active.length > 0 && <button className="link-muted" onClick={() => setParams(new URLSearchParams())}>Tout effacer</button>}
          </div>
          <div className="product-grid three">
            {loading && Array.from({ length: 6 }).map((_, i) => <div key={i} className="pcard skeleton" />)}
            {!loading && products?.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
          {!loading && !products?.length && (
            <div className="empty">
              <h3>Aucun article ne correspond</h3>
              <p>Essayez une autre recherche ou retirez des filtres.</p>
              <button className="btn btn-dark" onClick={() => setParams(new URLSearchParams())}>Réinitialiser</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
