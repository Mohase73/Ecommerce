import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, MapPin, MessageCircle, Phone, Printer, User } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import { apiRequest, extractErrorMessage } from '../../api/client';
import type { Order, OrderStatus } from '../../types';
import { STATUS, date, img, money, waLink } from '../../utils/format';
import { PageHead, Panel, StatusBadge } from '../../components/admin/ui';
import { useAdmin } from '../../context/AdminContext';

const FLOW: OrderStatus[] = ['new', 'confirmed', 'shipped', 'delivered'];
const NEXT: Record<string, { to: OrderStatus; label: string } | null> = {
  new: { to: 'confirmed', label: 'Confirmer la commande' },
  confirmed: { to: 'shipped', label: 'Marquer comme expédiée' },
  shipped: { to: 'delivered', label: 'Marquer comme livrée' },
  delivered: null,
  cancelled: { to: 'new', label: 'Réouvrir la commande' },
};

export default function OrderDetail() {
  const { id = '' } = useParams();
  const { data: o, reload } = useApi<Order>('Orders|read', { id });
  const { refresh } = useAdmin();
  const [busy, setBusy] = useState(false);

  const setStatus = async (status: OrderStatus) => {
    if (status === 'cancelled' && !confirm('Annuler cette commande ? Le stock sera remis en vente.')) return;
    setBusy(true);
    try {
      await apiRequest('Orders|status', { id, status });
      await reload();
      refresh();
    } catch (e) {
      alert(extractErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const togglePaid = async () => {
    await apiRequest('Orders|paid', { id, ispaid: !o?.ispaid });
    reload();
  };

  if (!o) return <div className="askeleton" style={{ height: 400 }} />;

  const step = FLOW.indexOf(o.status);
  const next = NEXT[o.status];
  const msg = `Bonjour ${o.name.split(' ')[0]}, ici Digital Store. Votre commande ${o.number} (${money(o.total)}) est ${STATUS[o.status].label.toLowerCase()}.`;

  return (
    <>
      <Link to="/admin/commandes" className="aback"><ArrowLeft size={14} /> Commandes</Link>
      <PageHead title={<>{o.number} <StatusBadge status={o.status} /> <span className={`apill ${o.ispaid ? 'tone-green' : 'tone-gray'}`}><i />{o.ispaid ? 'Payée' : 'Paiement en attente'}</span></>} subtitle={`Passée le ${date(o.dtcreated)} · via ${o.channel === 'whatsapp' ? 'WhatsApp' : 'le site'}`}>
        <button className="abtn" onClick={() => window.print()}><Printer size={14} /> Imprimer</button>
        {o.status !== 'cancelled' && o.status !== 'delivered' && <button className="abtn abtn-danger" disabled={busy} onClick={() => setStatus('cancelled')}>Annuler</button>}
        {next && <button className="abtn abtn-primary" disabled={busy} onClick={() => setStatus(next.to)}>{next.label}</button>}
      </PageHead>

      {o.status !== 'cancelled' && (
        <div className="asteps">
          {FLOW.map((s, i) => (
            <div key={s} className={`astep ${i <= step ? 'done' : ''} ${i === step ? 'current' : ''}`}>
              <span>{i < step || o.status === 'delivered' ? <Check size={12} /> : i + 1}</span>{STATUS[s].label}
            </div>
          ))}
        </div>
      )}

      <div className="agrid-2-1">
        <div className="astack">
          <Panel title={`Articles (${o.items?.length || 0})`} pad={false}>
            <table className="atable">
              <tbody>
                {o.items?.map((i) => (
                  <tr key={i.id}>
                    <td><div className="acell-img lg"><img src={img(i.image, 120)} alt="" /><div><b>{i.name}</b>{i.variant && <small className="amuted">{i.variant}</small>}</div></div></td>
                    <td className="amuted">{money(i.price)} × {i.qty}</td>
                    <td className="r"><b>{money(i.total)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="atotals">
              <div><span>Sous-total</span><span>{money(o.subtotal)}</span></div>
              {!!o.discount && <div className="atext-green"><span>Code promo {o.coupon}</span><span>−{money(o.discount)}</span></div>}
              <div><span>Livraison</span><span>{o.shipping ? money(o.shipping) : 'Offerte'}</span></div>
              <div className="grand"><span>Total</span><span>{money(o.total)}</span></div>
              <label className="acheck"><input type="checkbox" checked={o.ispaid} onChange={togglePaid} /> Paiement reçu</label>
            </div>
          </Panel>
          {o.note && <Panel title="Note du client"><p className="anote">{o.note}</p></Panel>}
        </div>
        <div className="astack">
          <Panel title="Client" action={o.customerid && <Link to={`/admin/clients/${o.customerid}`} className="alink">Fiche client</Link>}>
            <div className="ainfo">
              <div><User size={15} /><span><b>{o.name}</b>{o.customer && <small>{o.customer.countorders} commande(s) · {money(+o.customer.totalspent)}</small>}</span></div>
              <div><Phone size={15} /><a href={`tel:${o.phone}`}>{o.phone}</a></div>
              {o.email && <div><span className="ai">@</span><a href={`mailto:${o.email}`}>{o.email}</a></div>}
              <div><MapPin size={15} /><span>{o.address}<br />{o.city}</span></div>
            </div>
            <div className="arow-btns">
              <a className="abtn" href={`tel:${o.phone}`}><Phone size={14} /> Appeler</a>
              <a className="abtn abtn-wa" href={waLink(o.phone, msg)} target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp</a>
            </div>
          </Panel>
          <Panel title="Changer le statut">
            <div className="astatus-pick">
              {Object.keys(STATUS).map((s) => (
                <button key={s} className={o.status === s ? 'active' : ''} disabled={busy || o.status === s} onClick={() => setStatus(s as OrderStatus)}><StatusBadge status={s} /></button>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
