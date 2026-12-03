import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import type { Order } from '../../types';
import { STATUS, ago, img, money, num } from '../../utils/format';
import { Empty, Kpi, PageHead, Panel, StatusBadge } from '../../components/admin/ui';
import RevenueChart from '../../components/admin/RevenueChart';

interface Dash {
  days: number; revenue: number; revenueprev: number; orders: number; ordersprev: number; basket: number; basketprev: number;
  customers: number; customersprev: number; customerstotal: number; countlow: number;
  series: { date: string; revenue: number; orders: number }[];
  statuses: { status: string; count: number }[];
  top: { id: string; name: string; image: string; qty: number; revenue: number }[];
  lowstock: { id: string; name: string; image: string; variant: string | null; stock: number }[];
  recent: Order[];
}

const ORDER = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const { data: d } = useApi<Dash>('Admin|dashboard', { days });
  const totalStatus = d?.statuses.reduce((s, x) => s + x.count, 0) || 0;
  const hour = new Date().getHours();

  return (
    <>
      <PageHead title={`${hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir'} 👋`} subtitle="Voici ce qui se passe dans votre boutique.">
        <div className="aseg">
          {[7, 30, 90].map((n) => <button key={n} className={days === n ? 'active' : ''} onClick={() => setDays(n)}>{n} j</button>)}
        </div>
      </PageHead>

      <div className="akpis">
        <Kpi label="Chiffre d’affaires" value={d?.revenue || 0} prev={d?.revenueprev} format={money} />
        <Kpi label="Commandes" value={d?.orders || 0} prev={d?.ordersprev} format={num} />
        <Kpi label="Panier moyen" value={d?.basket || 0} prev={d?.basketprev} format={money} />
        <Kpi label="Nouveaux clients" value={d?.customers || 0} prev={d?.customersprev} format={num} hint={`${d?.customerstotal || 0} clients au total`} />
      </div>

      <div className="agrid-2-1">
        <Panel title="Chiffre d’affaires" action={<span className="amuted small">par jour · {days} derniers jours</span>}>
          {d ? <RevenueChart data={d.series} /> : <div className="askeleton" style={{ height: 240 }} />}
        </Panel>
        <Panel title="Commandes par statut" action={<Link to="/admin/commandes" className="alink">Gérer <ArrowRight size={13} /></Link>}>
          <div className="astatus">
            {ORDER.map((s) => {
              const n = d?.statuses.find((x) => x.status === s)?.count || 0;
              return (
                <Link key={s} to={`/admin/commandes?status=${s}`} className="astatus-row">
                  <div className="astatus-label"><StatusBadge status={s} /><b>{n}</b></div>
                  <div className="abar"><span className={`tone-${STATUS[s].tone}`} style={{ width: `${totalStatus ? (n / totalStatus) * 100 : 0}%` }} /></div>
                </Link>
              );
            })}
          </div>
        </Panel>
      </div>

      <div className="agrid-2-1">
        <Panel title="Dernières commandes" action={<Link to="/admin/commandes" className="alink">Tout voir <ArrowRight size={13} /></Link>} pad={false}>
          <table className="atable">
            <thead><tr><th>Commande</th><th>Client</th><th>Statut</th><th className="r">Total</th></tr></thead>
            <tbody>
              {d?.recent.map((o) => (
                <tr key={o.id} className="click">
                  <td><Link to={`/admin/commandes/${o.id}`} className="acell-main"><b>{o.number}</b><small>{ago(o.dtcreated)}</small></Link></td>
                  <td>{o.name}<br /><small className="amuted">{o.city}</small></td>
                  <td><StatusBadge status={o.status} /></td>
                  <td className="r"><b>{money(o.total)}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <div className="astack">
          <Panel title="Meilleures ventes">
            {!d?.top.length && <Empty>Aucune vente sur la période.</Empty>}
            {d?.top.map((t, i) => (
              <div key={t.id} className="arank">
                <span className="arank-n">{i + 1}</span>
                <img src={img(t.image, 80)} alt="" />
                <div><b>{t.name}</b><small>{t.qty} vendus</small></div>
                <span>{money(t.revenue)}</span>
              </div>
            ))}
          </Panel>
          <Panel title={<span className="awarn-title"><AlertTriangle size={15} /> Stock bas</span>} action={<span className="apill tone-amber"><i />{d?.countlow || 0}</span>}>
            {!d?.lowstock.length && <Empty>Tout est en stock 👍</Empty>}
            {d?.lowstock.map((s, i) => (
              <Link key={s.id + i} to={`/admin/produits/${s.id}`} className="arank">
                <img src={img(s.image, 80)} alt="" />
                <div><b>{s.name}</b><small>{s.variant || 'Article unique'}</small></div>
                <span className={s.stock ? 'atext-amber' : 'atext-red'}>{s.stock ? `${s.stock} restant${s.stock > 1 ? 's' : ''}` : 'Épuisé'}</span>
              </Link>
            ))}
          </Panel>
        </div>
      </div>
    </>
  );
}
