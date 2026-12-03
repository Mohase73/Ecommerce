import { useEffect, useState } from 'react';
import { Download, Mail, MessageCircle, Trash2 } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import { apiRequest, extractErrorMessage } from '../../api/client';
import type { Message } from '../../types';
import { ago, date, waLink } from '../../utils/format';
import { Empty, PageHead } from '../../components/admin/ui';
import { downloadCsv } from './Customers';
import { useAdmin } from '../../context/AdminContext';

interface Subscriber { id: string; email: string; dtcreated: string }

export default function Messages() {
  const [tab, setTab] = useState<'messages' | 'subscribers'>('messages');
  const { data: messages, reload } = useApi<Message[]>('Messages|list');
  const { data: subscribers, reload: reloadSubs } = useApi<Subscriber[]>('Subscribers|list');
  const [current, setCurrent] = useState<Message | null>(null);
  const { refresh } = useAdmin();

  useEffect(() => { if (!current && messages?.length) setCurrent(messages[0]); }, [messages, current]);

  const open = async (m: Message) => {
    setCurrent(m);
    if (!m.isread) {
      await apiRequest('Messages|read', { id: m.id }).catch(() => null);
      reload();
      refresh();
    }
  };

  const remove = async (m: Message) => {
    if (!confirm('Supprimer ce message ?')) return;
    await apiRequest('Messages|remove', { id: m.id }).catch((err) => alert(extractErrorMessage(err)));
    setCurrent(null);
    reload();
  };

  const removeSub = async (s: Subscriber) => {
    if (!confirm(`Désinscrire ${s.email} ?`)) return;
    await apiRequest('Subscribers|remove', { id: s.id });
    reloadSubs();
  };

  return (
    <>
      <PageHead title="Messages" subtitle="Demandes du formulaire de contact et abonnés à la newsletter">
        <div className="aseg">
          <button className={tab === 'messages' ? 'active' : ''} onClick={() => setTab('messages')}>Messages ({messages?.length ?? 0})</button>
          <button className={tab === 'subscribers' ? 'active' : ''} onClick={() => setTab('subscribers')}>Abonnés ({subscribers?.length ?? 0})</button>
        </div>
      </PageHead>

      {tab === 'messages' && (
        <div className="ainbox apanel">
          <div className="ainbox-list">
            {!messages?.length && <Empty>Aucun message pour le moment.</Empty>}
            {messages?.map((m) => (
              <button key={m.id} className={`ainbox-item ${current?.id === m.id ? 'active' : ''} ${m.isread ? '' : 'unread'}`} onClick={() => open(m)}>
                <div className="ainbox-top"><b>{m.name}</b><small>{ago(m.dtcreated)}</small></div>
                <span>{m.subject || 'Sans sujet'}</span>
                <small className="amuted">{m.body.slice(0, 80)}</small>
              </button>
            ))}
          </div>
          <div className="ainbox-view">
            {current ? (
              <>
                <div className="ainbox-head">
                  <div><h3>{current.subject || 'Sans sujet'}</h3><p className="amuted">{current.name} · <a href={`mailto:${current.email}`}>{current.email}</a>{current.phone && <> · {current.phone}</>} · {date(current.dtcreated)}</p></div>
                  <button className="aicon-btn danger" onClick={() => remove(current)} title="Supprimer"><Trash2 size={14} /></button>
                </div>
                <p className="ainbox-body">{current.body}</p>
                <div className="arow-btns">
                  <a className="abtn abtn-primary" href={`mailto:${current.email}?subject=${encodeURIComponent('Re: ' + (current.subject || 'Votre message'))}`}><Mail size={14} /> Répondre par e-mail</a>
                  {current.phone && <a className="abtn abtn-wa" href={waLink(current.phone, `Bonjour ${current.name.split(' ')[0]}, merci pour votre message.`)} target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp</a>}
                </div>
              </>
            ) : <Empty>Sélectionnez un message.</Empty>}
          </div>
        </div>
      )}

      {tab === 'subscribers' && (
        <div className="apanel">
          <div className="afilters"><span className="amuted small">{subscribers?.length ?? 0} abonnés</span><button className="abtn" onClick={() => downloadCsv('abonnes.csv', [['E-mail', 'Date'], ...(subscribers || []).map((s) => [s.email, date(s.dtcreated)])])}><Download size={14} /> Exporter CSV</button></div>
          <table className="atable">
            <thead><tr><th>E-mail</th><th>Inscrit</th><th /></tr></thead>
            <tbody>{subscribers?.map((s) => <tr key={s.id}><td>{s.email}</td><td className="amuted">{date(s.dtcreated)}</td><td className="r"><button className="aicon-btn danger" onClick={() => removeSub(s)}><Trash2 size={14} /></button></td></tr>)}</tbody>
          </table>
          {!subscribers?.length && <Empty>Aucun abonné.</Empty>}
        </div>
      )}
    </>
  );
}
