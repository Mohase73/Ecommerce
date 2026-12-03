import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ExternalLink, Globe, Image as ImageIcon, Inbox, LayoutDashboard, LogOut, Megaphone, Menu, Package, Percent, Search, Settings, ShoppingCart, Tag, Tags, Users, X } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import '../../admin.css';

const groups = [
  { title: null, items: [{ to: '/admin', icon: LayoutDashboard, label: 'Tableau de bord', end: true }] },
  { title: 'Ventes', items: [{ to: '/admin/commandes', icon: ShoppingCart, label: 'Commandes', badge: 'neworders' }, { to: '/admin/clients', icon: Users, label: 'Clients' }] },
  { title: 'Catalogue', items: [{ to: '/admin/produits', icon: Package, label: 'Produits' }, { to: '/admin/categories', icon: Tags, label: 'Catégories' }] },
  { title: 'Marketing', items: [{ to: '/admin/marketing/codes', icon: Tag, label: 'Codes promo' }, { to: '/admin/marketing/promotions', icon: Percent, label: 'Promotions' }, { to: '/admin/marketing/bannieres', icon: ImageIcon, label: 'Bannières & pop-up' }, { to: '/admin/marketing/campagnes', icon: Megaphone, label: 'Campagnes' }] },
  { title: 'Relation client', items: [{ to: '/admin/messages', icon: Inbox, label: 'Messages', badge: 'unread' }] },
  { title: 'Configuration', items: [{ to: '/admin/site', icon: Globe, label: 'Site public' }, { to: '/admin/parametres', icon: Settings, label: 'Paramètres' }] },
] as const;

export default function AdminShell() {
  const { token, me, logout, refresh } = useAdmin();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => { setOpen(false); refresh(); }, [location.pathname, refresh]);

  if (!token) return <Navigate to="/admin/login" replace />;

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/admin/commandes?q=${encodeURIComponent(q.trim())}`);
    setQ('');
  };

  return (
    <div className="adm">
      <aside className={`adm-side ${open ? 'open' : ''}`}>
        <div className="adm-brand">
          <img src="/logo-mark.png" alt="" />
          <div><b>Digital Store</b><small>Back-office</small></div>
          <button className="adm-icon only-m" onClick={() => setOpen(false)} aria-label="Fermer"><X size={16} /></button>
        </div>
        <nav>
          {groups.map((g, i) => (
            <div key={i} className="adm-group">
              {g.title && <span className="adm-group-title">{g.title}</span>}
              {g.items.map((it) => {
                const count = 'badge' in it && me ? (me as any)[it.badge] : 0;
                return (
                  <NavLink key={it.to} to={it.to} end={'end' in it}>
                    <it.icon size={16} /> {it.label}
                    {!!count && <span className="adm-count">{count}</span>}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="adm-side-foot">
          <div className="adm-user">
            <span className="adm-avatar">A</span>
            <div><b>Administrateur</b><small>{me?.email}</small></div>
          </div>
          <button className="adm-icon" onClick={logout} title="Déconnexion" aria-label="Déconnexion"><LogOut size={16} /></button>
        </div>
      </aside>
      {open && <div className="adm-overlay" onClick={() => setOpen(false)} />}

      <div className="adm-body">
        <header className="adm-top">
          <button className="adm-icon only-m" onClick={() => setOpen(true)} aria-label="Menu"><Menu size={18} /></button>
          <form className="adm-search" onSubmit={search}>
            <Search size={15} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une commande, un client, un téléphone…" />
            <kbd>↵</kbd>
          </form>
          <div className="adm-top-right">
            <Link to="/admin/produits/nouveau" className="abtn abtn-primary">+ Produit</Link>
            <a href="/" target="_blank" rel="noreferrer" className="abtn"><ExternalLink size={14} /> Boutique</a>
          </div>
        </header>
        <main className="adm-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
