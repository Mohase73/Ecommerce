import { Link } from 'react-router-dom';
import { RotateCcw, ShieldCheck, Truck, Wallet } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useApi } from '../utils/useApi';
import type { Category } from '../types';
import { money } from '../utils/format';
import NewsletterForm from './NewsletterForm';

export default function Footer() {
  const { settings } = useSettings();
  const { data: categories } = useApi<Category[]>('Catalog|categories');
  return (
    <footer className="footer">
      <div className="container perks">
        {[
          { icon: Truck, t: 'Livraison rapide', d: settings.freeshipping ? `Offerte dès ${money(settings.freeshipping)}` : 'En 24/48 h' },
          { icon: Wallet, t: 'Paiement à la livraison', d: 'Espèces ou mobile money' },
          { icon: RotateCcw, t: 'Retours faciles', d: 'Sous 7 jours' },
          { icon: ShieldCheck, t: 'Qualité contrôlée', d: 'Articles neufs et vérifiés' },
        ].map((p) => (
          <div key={p.t} className="perk">
            <span className="perk-icon"><p.icon size={18} /></span>
            <div><b>{p.t}</b><span>{p.d}</span></div>
          </div>
        ))}
      </div>
      <div className="footer-main">
        <div className="container footer-top">
          <div className="footer-brand">
            <Link to="/" className="logo"><img src="/logo-mark.png" alt="" /><span>Digital <em>store</em></span></Link>
            <p>{settings.tagline || 'Tout ce dont vous avez besoin, au même endroit.'}</p>
            <div className="footer-news">
              <b>Offres et nouveautés en avant-première</b>
              <NewsletterForm />
            </div>
          </div>
          <div className="footer-cols">
            <div>
              <h4>Rayons</h4>
              {categories?.slice(0, 9).map((c) => <Link key={c.id} to={`/boutique?cat=${c.slug}`}>{c.name}</Link>)}
            </div>
            <div>
              <h4>Boutique</h4>
              <Link to="/boutique?sort=new">Nouveautés</Link>
              <Link to="/boutique?sale=1">Promotions</Link>
              <Link to="/panier">Mon panier</Link>
              <Link to="/a-propos">À propos</Link>
              <Link to="/contact">Contact & aide</Link>
            </div>
            <div>
              <h4>Nous trouver</h4>
              <span>{settings.address}</span>
              <span>{settings.phone}</span>
              <span>{settings.email}</span>
              <span>{settings.hours}</span>
            </div>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} {settings.storename}. Tous droits réservés.</span>
          <Link to="/admin">Espace admin</Link>
        </div>
      </div>
    </footer>
  );
}
