import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Phone } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import { apiRequest, extractErrorMessage } from '../../api/client';
import type { Customer } from '../../types';
import { date, day, img, money, waLink } from '../../utils/format';
import { PageHead, Panel, StatusBadge } from '../../components/admin/ui';

export default function CustomerDetail() {
  const { id = '' } = useParams();
  const { data: c, reload } = useApi<Customer>('Customers|read', { id });
  const [form, setForm] = useState<Partial<Customer>>({});
  const [saved, setSaved] = useState('');
  const navigate = useNavigate();

  useEffect(() => { if (c) setForm({ name: c.name, email: c.email, city: c.city, address: c.address, note: c.note }); }, [c]);

  if (!c) return <div className="askeleton" style={{ height: 400 }} />;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('Customers|save', { id, ...form });
      setSaved('Enregistré');
      reload();
      setTimeout(() => setSaved(''), 2000);
    } catch (err) {
      setSaved(extractErrorMessage(err));
    }
  };

  const avg = c.countorders ? c.totalspent / c.countorders : 0;

  return (
    <>
      <Link to="/admin/clients" className="aback"><ArrowLeft size={14} /> Clients</Link>
      <PageHead title={<span className="atitle-avatar"><span className="aavatar lg">{c.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>{c.name}</span>} subtitle={`Client depuis le ${day(c.dtcreated)} · ${c.city || ''}`}>
        <a className="abtn" href={`tel:${c.phone}`}><Phone size={14} /> Appeler</a>
        <a className="abtn abtn-wa" href={waLink(c.phone, `Bonjour ${c.name.split(' ')[0]}, ici Digital Store.`)} target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp</a>
      </PageHead>
      <div className="akpis three">
        <div className="akpi"><span className="akpi-label">Commandes</span><b>{c.countorders}</b></div>
        <div className="akpi"><span className="akpi-label">Total dépensé</span><b>{money(c.totalspent)}</b></div>
        <div className="akpi"><span className="akpi-label">Panier moyen</span><b>{money(avg)}</b></div>
      </div>
      <div className="agrid-2-1">
        <Panel title="Historique des commandes" pad={false}>
          <table className="atable">
            <thead><tr><th>Commande</th><th>Date</th><th>Statut</th><th className="r">Total</th></tr></thead>
            <tbody>
              {c.orders?.map((o) => (
                <tr key={o.id} className="click" onClick={() => navigate(`/admin/commandes/${o.id}`)}>
                  <td><div className="acell-img"><img src={img(o.image, 80)} alt="" /><b>{o.number}</b></div></td>
                  <td className="amuted">{date(o.dtcreated)}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td className="r"><b>{money(o.total)}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel title="Informations">
          <form className="aform" onSubmit={save}>
            <label className="afield">Nom<input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label className="afield">Téléphone<input value={c.phone} disabled /></label>
            <label className="afield">E-mail<input value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <div className="arow2">
              <label className="afield">Ville<input value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
              <label className="afield">Adresse<input value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label>
            </div>
            <label className="afield">Note interne<textarea rows={3} value={form.note || ''} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Préférences, tailles, remarques…" /></label>
            <div className="arow-btns"><button className="abtn abtn-primary">Enregistrer</button>{saved && <span className="amuted small">{saved}</span>}</div>
          </form>
        </Panel>
      </div>
    </>
  );
}
