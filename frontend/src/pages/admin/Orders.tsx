import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import type { Order } from '../../types';
import { STATUS, ago, img, money } from '../../utils/format';
import { Empty, PageHead, StatusBadge } from '../../components/admin/ui';

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const q = params.get('q') || '';
  const [search, setSearch] = useState(q);
  const navigate = useNavigate();
  const { data, loading } = useApi<{ items: Order[]; counts: { status: string; count: number }[] }>('Orders|list', { status: status || undefined, search: q || undefined });

  useEffect(() => setSearch(q), [q]);
  useEffect(() => {
    if (search === q) return;
    const t = setTimeout(() => { const n = new URLSearchParams(params); if (search) n.set('q', search); else n.delete('q'); setParams(n); }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const count = (s: string) => data?.counts.find((c) => c.status === s)?.count || 0;
  const all = data?.counts.reduce((n, c) => n + c.count, 0) || 0;
  const setStatus = (s: string) => { const n = new URLSearchParams(params); if (s) n.set('status', s); else n.delete('status'); setParams(n); };

  return (
    <>
      <PageHead title="Commandes" subtitle={`${all} commandes au total · ${count('new')} à traiter`} />
      <div className="apanel">
        <div className="atabs">
          <button className={!status ? 'active' : ''} onClick={() => setStatus('')}>Toutes <span>{all}</span></button>
          {Object.entries(STATUS).map(([k, v]) => <button key={k} className={status === k ? 'active' : ''} onClick={() => setStatus(k)}>{v.label} <span>{count(k)}</span></button>)}
        </div>
        <div className="afilters">
          <div className="ainput-icon"><Search size={14} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="N° de commande, nom, téléphone…" /></div>
        </div>
        <table className="atable">
          <thead><tr><th>Commande</th><th>Date</th><th>Client</th><th>Articles</th><th>Canal</th><th>Paiement</th><th>Statut</th><th className="r">Total</th></tr></thead>
          <tbody>
            {data?.items.map((o) => (
              <tr key={o.id} className="click" onClick={() => navigate(`/admin/commandes/${o.id}`)}>
                <td><div className="acell-img"><img src={img(o.image, 80)} alt="" /><b>{o.number}</b></div></td>
                <td className="amuted">{ago(o.dtcreated)}</td>
                <td><b className="aw500">{o.name}</b><br /><small className="amuted">{o.phone}</small></td>
                <td>{o.countitems}</td>
                <td><span className="atag">{o.channel === 'whatsapp' ? 'WhatsApp' : 'Site'}</span>{o.coupon && <span className="atag tone-blue" title="Code promo">{o.coupon}</span>}</td>
                <td><span className={`apill ${o.ispaid ? 'tone-green' : 'tone-gray'}`}><i />{o.ispaid ? 'Payée' : 'En attente'}</span></td>
                <td><StatusBadge status={o.status} /></td>
                <td className="r"><b>{money(o.total)}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !data?.items.length && <Empty>Aucune commande ne correspond. <Link to="/admin/commandes" className="alink">Réinitialiser</Link></Empty>}
      </div>
    </>
  );
}
