import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Search } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import type { Customer } from '../../types';
import { ago, money } from '../../utils/format';
import { Empty, PageHead } from '../../components/admin/ui';

export function downloadCsv(name: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = name;
  a.click();
}

export default function Customers() {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent');
  const { data, loading } = useApi<Customer[]>('Customers|list', { search: search || undefined, sort });
  const navigate = useNavigate();

  const exportCsv = () => downloadCsv('clients.csv', [['Nom', 'Téléphone', 'E-mail', 'Ville', 'Commandes', 'Total dépensé'], ...(data || []).map((c) => [c.name, c.phone, c.email || '', c.city || '', c.countorders, c.totalspent])]);

  return (
    <>
      <PageHead title="Clients" subtitle={`${data?.length ?? 0} clients`}>
        <button className="abtn" onClick={exportCsv}><Download size={14} /> Exporter CSV</button>
      </PageHead>
      <div className="apanel">
        <div className="afilters">
          <div className="ainput-icon"><Search size={14} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nom, téléphone, e-mail, ville…" /></div>
          <select className="aselect" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="recent">Dernière commande</option>
            <option value="spent">Total dépensé</option>
            <option value="orders">Nombre de commandes</option>
            <option value="name">Nom</option>
          </select>
        </div>
        <table className="atable">
          <thead><tr><th>Client</th><th>Téléphone</th><th>Ville</th><th>Commandes</th><th>Dernière commande</th><th className="r">Total dépensé</th></tr></thead>
          <tbody>
            {data?.map((c) => (
              <tr key={c.id} className="click" onClick={() => navigate(`/admin/clients/${c.id}`)}>
                <td><div className="acell-img"><span className="aavatar">{c.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span><div><b className="aw500">{c.name}</b><small className="amuted">{c.email}</small></div></div></td>
                <td>{c.phone}</td>
                <td>{c.city}</td>
                <td>{c.countorders}</td>
                <td className="amuted">{c.dtlastorder ? ago(c.dtlastorder) : '—'}</td>
                <td className="r"><b>{money(c.totalspent)}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !data?.length && <Empty>Aucun client trouvé.</Empty>}
      </div>
    </>
  );
}
