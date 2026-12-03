import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, Crown, Download, Mail, MapPin, MessageCircle, Moon, Plus, Send, Sparkles, Trash2, Users } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import { apiRequest, extractErrorMessage } from '../../api/client';
import type { Campaign, Coupon, Recipient } from '../../types';
import { ago, money, waLink } from '../../utils/format';
import { Empty, PageHead, Panel } from '../../components/admin/ui';
import { MarketingTabs, shortDate } from '../../components/admin/marketing';
import { useSettings } from '../../context/SettingsContext';
import { downloadCsv } from './Customers';

const SEGMENTS = [
  { v: 'all', l: 'Tous les clients', d: 'Toute votre base clients', icon: Users },
  { v: 'inactive', l: 'Clients inactifs', d: 'Pas de commande depuis X jours', icon: Moon },
  { v: 'vip', l: 'Meilleurs clients', d: 'Ont dépensé plus de X FCFA', icon: Crown },
  { v: 'new', l: 'Nouveaux clients', d: 'Une seule commande', icon: Sparkles },
  { v: 'city', l: 'Par ville', d: 'Clients d’une ville', icon: MapPin },
  { v: 'subscribers', l: 'Abonnés newsletter', d: 'E-mail uniquement', icon: Mail },
];

const TEMPLATES = [
  { l: 'Offre spéciale', t: 'Bonjour {prenom} 👋\nPour vous remercier de votre fidélité, profitez de -10 % avec le code {code} sur {boutique}. Valable cette semaine seulement !' },
  { l: 'On vous a manqué', t: 'Bonjour {prenom},\nCela fait un moment ! De nombreuses nouveautés vous attendent sur {boutique}. Voici un code pour votre retour : {code} 🎁' },
  { l: 'Nouveautés', t: 'Bonjour {prenom},\nNos nouveaux arrivages sont en ligne : mode, maison, beauté, high-tech… Découvrez-les vite sur {boutique} !' },
];

interface Audience { items: Recipient[]; cities: { city: string; count: number }[] }

function personalize(text: string, r: Recipient, code: string, store: string) {
  const first = (r.name || '').split(' ')[0];
  return text.replace(/\{prenom\}/g, first).replace(/\{nom\}/g, r.name).replace(/\{code\}/g, code || '').replace(/\{boutique\}/g, store);
}

function Builder({ onSaved, onCancel }: { onSaved: (id: string) => void; onCancel: () => void }) {
  const { settings } = useSettings();
  const { data: coupons } = useApi<Coupon[]>('Coupons|list');
  const [f, setF] = useState({ name: '', channel: 'whatsapp' as 'whatsapp' | 'email', segment: 'all', days: 30, minspent: 100000, city: '', message: TEMPLATES[0].t, code: '' });
  const [aud, setAud] = useState<Audience | null>(null);
  const [error, setError] = useState('');
  const store = settings.storename || 'Digital Store';

  useEffect(() => {
    const t = setTimeout(() => {
      apiRequest<Audience>('Campaigns|audience', { channel: f.channel, segment: f.segment, days: f.days, minspent: f.minspent, city: f.city || undefined }).then(setAud).catch(() => setAud(null));
    }, 250);
    return () => clearTimeout(t);
  }, [f.channel, f.segment, f.days, f.minspent, f.city]);

  useEffect(() => { if (f.segment === 'subscribers' && f.channel !== 'email') setF((x) => ({ ...x, channel: 'email' })); }, [f.segment, f.channel]);
  useEffect(() => { if (!f.code && coupons?.length) setF((x) => ({ ...x, code: coupons.find((c) => c.isactive)?.code || '' })); }, [coupons]); // eslint-disable-line react-hooks/exhaustive-deps

  const sample = aud?.items[0] || { id: '', name: 'Aminata Ouédraogo', countorders: 0, totalspent: 0 };
  const seg = SEGMENTS.find((s) => s.v === f.segment)!;

  const save = async () => {
    setError('');
    try {
      const id = await apiRequest<string>('Campaigns|save', { ...f, name: f.name || `${seg.l} — ${new Date().toLocaleDateString('fr-FR')}`, city: f.city || undefined, code: f.code || undefined });
      onSaved(id);
    } catch (e) {
      setError(extractErrorMessage(e));
    }
  };

  return (
    <>
      <button className="aback" onClick={onCancel}><ArrowLeft size={14} /> Campagnes</button>
      <div className="agrid-2-1">
        <div className="astack">
          <Panel title="1. Canal">
            <div className="aseg-cards">
              <button type="button" className={f.channel === 'whatsapp' ? 'active' : ''} disabled={f.segment === 'subscribers'} onClick={() => setF({ ...f, channel: 'whatsapp' })}><b><MessageCircle size={14} /> WhatsApp</b><small>Un clic par client, message personnalisé</small></button>
              <button type="button" className={f.channel === 'email' ? 'active' : ''} onClick={() => setF({ ...f, channel: 'email' })}><b><Mail size={14} /> E-mail</b><small>Via votre messagerie, ou export de la liste</small></button>
            </div>
          </Panel>
          <Panel title="2. Destinataires" action={<span className="apill tone-blue"><i />{aud ? aud.items.length : '…'} contact(s)</span>}>
            <div className="aseg-grid">
              {SEGMENTS.map((s) => (
                <button key={s.v} type="button" className={f.segment === s.v ? 'active' : ''} onClick={() => setF({ ...f, segment: s.v })}>
                  <s.icon size={16} /><b>{s.l}</b><small>{s.d}</small>
                </button>
              ))}
            </div>
            {f.segment === 'inactive' && <label className="afield ainline">Sans commande depuis<input type="number" min={1} value={f.days} onChange={(e) => setF({ ...f, days: +e.target.value })} /> jours</label>}
            {f.segment === 'vip' && <label className="afield ainline">Ayant dépensé au moins<input type="number" min={0} step={10000} value={f.minspent} onChange={(e) => setF({ ...f, minspent: +e.target.value })} /> FCFA</label>}
            {f.segment === 'city' && (
              <label className="afield ainline">Ville
                <select className="aselect" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}>
                  <option value="">Choisir…</option>
                  {aud?.cities.map((c) => <option key={c.city} value={c.city}>{c.city} ({c.count})</option>)}
                </select>
              </label>
            )}
            {!!aud?.items.length && (
              <div className="arecip-preview">
                {aud.items.slice(0, 8).map((r) => <span key={r.id} className="atag">{r.name}</span>)}
                {aud.items.length > 8 && <span className="amuted small">+ {aud.items.length - 8} autres</span>}
              </div>
            )}
          </Panel>
          <Panel title="3. Message">
            <div className="aform">
              <div className="apresets">{TEMPLATES.map((t) => <button key={t.l} type="button" className="atag click" onClick={() => setF({ ...f, message: t.t })}>{t.l}</button>)}</div>
              <label className="afield">Texte<textarea rows={6} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
              <p className="amuted small">Variables : <code>{'{prenom}'}</code> <code>{'{nom}'}</code> <code>{'{code}'}</code> <code>{'{boutique}'}</code></p>
              <div className="arow2">
                <label className="afield">Code promo à inclure
                  <select className="aselect full" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })}>
                    <option value="">Aucun</option>
                    {coupons?.map((c) => <option key={c.id} value={c.code}>{c.code}{c.isactive ? '' : ' (inactif)'}</option>)}
                  </select>
                </label>
                <label className="afield">Nom de la campagne<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder={`${seg.l} — ${new Date().toLocaleDateString('fr-FR')}`} /></label>
              </div>
            </div>
          </Panel>
        </div>
        <div className="astack asticky">
          <Panel title="Aperçu">
            <div className={`abubble ${f.channel}`}>{personalize(f.message, sample as Recipient, f.code, store)}</div>
            <p className="amuted small">Exemple pour {sample.name}.</p>
          </Panel>
          <Panel title="Récapitulatif">
            <div className="ainfo">
              <div><span className="ai">→</span><span>{f.channel === 'whatsapp' ? 'WhatsApp' : 'E-mail'} · {seg.l}</span></div>
              <div><span className="ai">#</span><span><b>{aud?.items.length ?? '…'}</b> destinataire(s)</span></div>
              {f.code && <div><span className="ai">%</span><span>Code {f.code}</span></div>}
            </div>
            {error && <p className="aerr">{error}</p>}
            <button className="abtn abtn-primary" disabled={!aud?.items.length || !f.message.trim()} onClick={save}><Send size={14} /> Créer et passer à l’envoi</button>
          </Panel>
        </div>
      </div>
    </>
  );
}

function Detail({ id, onBack }: { id: string; onBack: () => void }) {
  const { settings } = useSettings();
  const { data: c, setData } = useApi<Campaign>('Campaigns|read', { id });
  const [copied, setCopied] = useState(false);
  const store = settings.storename || 'Digital Store';

  const sent = useMemo(() => new Set(c?.sent || []), [c]);
  if (!c) return <div className="askeleton" style={{ height: 400 }} />;
  const recipients = c.recipients || [];
  const done = recipients.filter((r) => sent.has(r.id)).length;

  const mark = async (r: Recipient, value = true) => {
    const next = value ? Array.from(new Set([...(c.sent || []), r.id])) : (c.sent || []).filter((x) => x !== r.id);
    setData({ ...c, sent: next });
    await apiRequest('Campaigns|sent', { id: c.id, recipientid: r.id, sent: value }).catch(() => null);
  };

  const emails = recipients.map((r) => r.email).filter(Boolean) as string[];
  const subject = `${store} — ${c.name}`;
  const body = (c.message || '').replace(/\{prenom\}|\{nom\}/g, '').replace(/\{code\}/g, c.code || '').replace(/\{boutique\}/g, store).replace(/Bonjour\s*,/, 'Bonjour,').replace(/Bonjour\s+👋/, 'Bonjour 👋');
  const chunks: string[][] = [];
  for (let i = 0; i < emails.length; i += 40) chunks.push(emails.slice(i, i + 40));

  return (
    <>
      <button className="aback" onClick={onBack}><ArrowLeft size={14} /> Campagnes</button>
      <div className="adm-head">
        <div><h1>{c.name}</h1><p>{c.channel === 'whatsapp' ? 'WhatsApp' : 'E-mail'} · {SEGMENTS.find((s) => s.v === c.segment)?.l} · créée {ago(c.dtcreated)}</p></div>
        <div className="adm-head-actions">
          <button className="abtn" onClick={() => downloadCsv(`campagne-${c.id}.csv`, [['Nom', 'Téléphone', 'E-mail', 'Ville', 'Commandes', 'Total dépensé', 'Envoyé'], ...recipients.map((r) => [r.name, r.phone || '', r.email || '', r.city || '', String(r.countorders), String(r.totalspent), sent.has(r.id) ? 'oui' : 'non'])])}><Download size={14} /> Exporter</button>
        </div>
      </div>

      <div className="aprogress">
        <div><b>{done} / {recipients.length}</b> {c.channel === 'whatsapp' ? 'messages envoyés' : 'contacts traités'}</div>
        <div className="abar"><span className="tone-green" style={{ width: `${recipients.length ? (done / recipients.length) * 100 : 0}%` }} /></div>
      </div>

      {c.channel === 'email' && (
        <Panel title="Envoyer par e-mail">
          <p className="amuted small">Ouvre votre messagerie avec les destinataires en copie cachée (par lots de 40). Vous pouvez aussi copier les adresses pour un outil d’e-mailing.</p>
          <div className="arow-btns">
            {chunks.map((ch, i) => <a key={i} className="abtn abtn-primary" href={`mailto:?bcc=${encodeURIComponent(ch.join(','))}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`} onClick={() => recipients.filter((r) => r.email && ch.includes(r.email)).forEach((r) => !sent.has(r.id) && mark(r))}><Mail size={14} /> Lot {i + 1} ({ch.length})</a>)}
            <button className="abtn" onClick={() => { navigator.clipboard?.writeText(emails.join(', ')).catch(() => null); setCopied(true); }}>{copied ? <><Check size={14} /> Copié</> : <><Copy size={14} /> Copier les {emails.length} adresses</>}</button>
          </div>
        </Panel>
      )}

      <div className="apanel" style={{ marginTop: 16 }}>
        <table className="atable">
          <thead><tr><th>Destinataire</th><th>Contact</th><th>Commandes</th><th className="r">Dépensé</th><th>Dernière commande</th><th className="r">Envoi</th></tr></thead>
          <tbody>
            {recipients.map((r) => (
              <tr key={r.id} className={sent.has(r.id) ? 'adone' : ''}>
                <td><b className="aw500">{r.name}</b>{r.city && <small className="amuted ablock">{r.city}</small>}</td>
                <td className="amuted">{c.channel === 'whatsapp' ? r.phone : r.email}</td>
                <td>{r.countorders}</td>
                <td className="r">{money(r.totalspent)}</td>
                <td className="amuted">{r.dtlastorder ? ago(r.dtlastorder) : '—'}</td>
                <td className="r nowrap">
                  {c.channel === 'whatsapp' && r.phone && (
                    <a className={`abtn ${sent.has(r.id) ? '' : 'abtn-wa'}`} href={waLink(r.phone, personalize(c.message, r, c.code || '', store))} target="_blank" rel="noreferrer" onClick={() => mark(r)}>
                      <MessageCircle size={13} /> {sent.has(r.id) ? 'Renvoyer' : 'Envoyer'}
                    </a>
                  )}
                  <label className="acheck inline" title="Marquer comme envoyé"><input type="checkbox" checked={sent.has(r.id)} onChange={(e) => mark(r, e.target.checked)} /></label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!recipients.length && <Empty>Aucun destinataire ne correspond plus à ce segment.</Empty>}
      </div>
    </>
  );
}

export default function Campaigns() {
  const { data, reload } = useApi<Campaign[]>('Campaigns|list');
  const [view, setView] = useState<'list' | 'new' | string>('list');

  const remove = async (c: Campaign) => {
    if (!confirm(`Supprimer la campagne « ${c.name} » ?`)) return;
    await apiRequest('Campaigns|remove', { id: c.id });
    reload();
  };

  if (view === 'new') return <><PageHead title="Nouvelle campagne" subtitle="Ciblez un groupe de clients et envoyez-leur un message personnalisé" /><Builder onCancel={() => setView('list')} onSaved={(id) => { reload(); setView(id); }} /></>;
  if (view !== 'list') return <Detail id={view} onBack={() => { reload(); setView('list'); }} />;

  return (
    <>
      <PageHead title="Marketing" subtitle="Codes promo, promotions, bannières et campagnes clients">
        <button className="abtn abtn-primary" onClick={() => setView('new')}><Plus size={14} /> Nouvelle campagne</button>
      </PageHead>
      <MarketingTabs />
      <p className="ahelp">Relancez vos clients sur <b>WhatsApp</b> (un message personnalisé par client, en un clic) ou par <b>e-mail</b>. Ciblez par exemple les clients qui n’ont pas commandé depuis 30 jours avec un code de retour.</p>
      <div className="apanel">
        <table className="atable">
          <thead><tr><th>Campagne</th><th>Canal</th><th>Cible</th><th>Code</th><th>Progression</th><th>Créée</th><th /></tr></thead>
          <tbody>
            {data?.map((c) => (
              <tr key={c.id} className="click" onClick={() => setView(c.id)}>
                <td><b className="aw500">{c.name}</b></td>
                <td>{c.channel === 'whatsapp' ? <span className="apill tone-green"><i />WhatsApp</span> : <span className="apill tone-blue"><i />E-mail</span>}</td>
                <td className="amuted">{SEGMENTS.find((s) => s.v === c.segment)?.l}</td>
                <td>{c.code ? <span className="acode static">{c.code}</span> : <span className="amuted">—</span>}</td>
                <td style={{ minWidth: 140 }}><small>{c.countsent || 0} / {c.countrecipients}</small><div className="abar sm"><span className="tone-green" style={{ width: `${c.countrecipients ? ((c.countsent || 0) / c.countrecipients) * 100 : 0}%` }} /></div></td>
                <td className="amuted">{shortDate(c.dtcreated)}</td>
                <td className="r" onClick={(e) => e.stopPropagation()}><button className="aicon-btn danger" onClick={() => remove(c)}><Trash2 size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && !data.length && <Empty>Aucune campagne pour le moment.</Empty>}
      </div>
    </>
  );
}
