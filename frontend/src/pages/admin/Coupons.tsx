import { useState } from 'react';
import { Check, Copy, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import { apiRequest, extractErrorMessage } from '../../api/client';
import type { Coupon } from '../../types';
import { money } from '../../utils/format';
import { Empty, PageHead } from '../../components/admin/ui';
import { MarketingTabs, Modal, PeriodBadge, fromLocalInput, shortDate, toLocalInput } from '../../components/admin/marketing';

const blank = { code: '', description: '', type: 'percent' as Coupon['type'], value: 10, minamount: 0, maxuses: 0, dtstart: '', dtend: '', isactive: true };

function label(c: Pick<Coupon, 'type' | 'value'>) {
  return c.type === 'percent' ? `−${c.value} %` : c.type === 'fixed' ? `−${money(c.value)}` : 'Livraison offerte';
}

function randomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return 'DS' + Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export default function Coupons() {
  const { data, reload, setData } = useApi<Coupon[]>('Coupons|list');
  const [form, setForm] = useState<(typeof blank & { id?: string }) | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  const open = (c?: Coupon) => {
    setError('');
    setForm(c ? { id: c.id, code: c.code, description: c.description || '', type: c.type, value: c.value, minamount: c.minamount, maxuses: c.maxuses, dtstart: toLocalInput(c.dtstart), dtend: toLocalInput(c.dtend), isactive: c.isactive } : { ...blank, code: randomCode() });
  };

  const save = async () => {
    if (!form) return;
    try {
      await apiRequest('Coupons|save', { ...form, dtstart: fromLocalInput(form.dtstart), dtend: fromLocalInput(form.dtend) });
      setForm(null);
      reload();
    } catch (e) {
      setError(extractErrorMessage(e));
    }
  };

  const toggle = async (c: Coupon) => {
    setData((data || []).map((x) => (x.id === c.id ? { ...x, isactive: !c.isactive } : x)));
    await apiRequest('Coupons|toggle', { id: c.id, isactive: !c.isactive }).catch(() => reload());
  };

  const remove = async (c: Coupon) => {
    if (!confirm(`Supprimer le code ${c.code} ?`)) return;
    await apiRequest('Coupons|remove', { id: c.id });
    reload();
  };

  const copy = (code: string) => { navigator.clipboard?.writeText(code).catch(() => null); setCopied(code); setTimeout(() => setCopied(''), 1500); };

  const totals = (data || []).reduce((t, c) => ({ uses: t.uses + c.countused, discount: t.discount + (+c.totaldiscount || 0), revenue: t.revenue + (+(c.revenue || 0)) }), { uses: 0, discount: 0, revenue: 0 });

  return (
    <>
      <PageHead title="Marketing" subtitle="Codes promo, promotions, bannières et campagnes clients">
        <button className="abtn abtn-primary" onClick={() => open()}><Plus size={14} /> Nouveau code</button>
      </PageHead>
      <MarketingTabs />

      <div className="akpis">
        <div className="akpi"><span className="akpi-label">Codes</span><b>{data?.length ?? '–'}</b><div className="akpi-foot"><small>{data?.filter((c) => c.isactive).length ?? 0} activés</small></div></div>
        <div className="akpi"><span className="akpi-label">Utilisations</span><b>{totals.uses}</b><div className="akpi-foot"><small>commandes avec un code</small></div></div>
        <div className="akpi"><span className="akpi-label">Remises accordées</span><b>{money(totals.discount)}</b><div className="akpi-foot"><small>au total</small></div></div>
        <div className="akpi"><span className="akpi-label">Ventes générées</span><b>{money(totals.revenue)}</b><div className="akpi-foot"><small>commandes non annulées</small></div></div>
      </div>

      <div className="apanel">
        <table className="atable">
          <thead><tr><th>Code</th><th>Réduction</th><th>Conditions</th><th>Utilisations</th><th className="r">Ventes générées</th><th>Validité</th><th>Statut</th><th>Actif</th><th /></tr></thead>
          <tbody>
            {data?.map((c) => (
              <tr key={c.id}>
                <td>
                  <button className="acode" onClick={() => copy(c.code)} title="Copier">{c.code} {copied === c.code ? <Check size={12} /> : <Copy size={12} />}</button>
                  {c.description && <small className="amuted ablock">{c.description}</small>}
                </td>
                <td><b>{label(c)}</b></td>
                <td className="amuted small">{c.minamount ? `Dès ${money(c.minamount)}` : 'Sans minimum'}<br />{c.maxuses ? `${c.maxuses} utilisations max.` : 'Illimité'}</td>
                <td>
                  <b>{c.countused}</b>{c.maxuses ? <span className="amuted"> / {c.maxuses}</span> : null}
                  {c.maxuses > 0 && <div className="abar sm"><span className="tone-blue" style={{ width: `${Math.min(100, (c.countused / c.maxuses) * 100)}%` }} /></div>}
                </td>
                <td className="r">{money(c.revenue || 0)}</td>
                <td className="amuted small">{c.dtstart || c.dtend ? <>{c.dtstart ? `Du ${shortDate(c.dtstart)}` : 'Dès maintenant'}<br />{c.dtend ? `au ${shortDate(c.dtend)}` : 'sans fin'}</> : 'Permanent'}</td>
                <td><PeriodBadge item={c} /></td>
                <td><button className={`aswitch ${c.isactive ? 'on' : ''}`} onClick={() => toggle(c)} aria-label="Activer" /></td>
                <td className="r nowrap">
                  <button className="aicon-btn" onClick={() => open(c)} title="Modifier"><Pencil size={14} /></button>
                  <button className="aicon-btn danger" onClick={() => remove(c)} title="Supprimer"><Trash2 size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && !data.length && <Empty>Aucun code promo. Créez-en un pour récompenser vos clients ou lancer une offre de bienvenue.</Empty>}
      </div>

      {form && (
        <Modal title={form.id ? `Modifier ${form.code}` : 'Nouveau code promo'} onClose={() => setForm(null)} footer={<><button className="abtn" onClick={() => setForm(null)}>Annuler</button><button className="abtn abtn-primary" onClick={save}>Enregistrer</button></>}>
          <div className="aform">
            <div className="arow2">
              <label className="afield">Code *<div className="ainput-btn"><input className="mono" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '') })} /><button type="button" className="abtn" onClick={() => setForm({ ...form, code: randomCode() })}>Générer</button></div></label>
              <label className="afield">Description interne<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Ex : offre de bienvenue" /></label>
            </div>
            <div className="afield">Type de réduction
              <div className="aseg-cards">
                {([['percent', 'Pourcentage', '−10 %'], ['fixed', 'Montant fixe', '−5 000 FCFA'], ['shipping', 'Livraison offerte', '0 FCFA de port']] as const).map(([v, l, ex]) => (
                  <button type="button" key={v} className={form.type === v ? 'active' : ''} onClick={() => setForm({ ...form, type: v })}><b>{l}</b><small>{ex}</small></button>
                ))}
              </div>
            </div>
            <div className="arow3">
              {form.type !== 'shipping' && <label className="afield">{form.type === 'percent' ? 'Remise (%)' : 'Remise (FCFA)'} *<input type="number" min={1} max={form.type === 'percent' ? 100 : undefined} value={form.value} onChange={(e) => setForm({ ...form, value: +e.target.value })} /></label>}
              <label className="afield">Achat minimum (FCFA)<input type="number" min={0} value={form.minamount || ''} placeholder="Aucun" onChange={(e) => setForm({ ...form, minamount: +e.target.value })} /></label>
              <label className="afield">Utilisations max.<input type="number" min={0} value={form.maxuses || ''} placeholder="Illimité" onChange={(e) => setForm({ ...form, maxuses: +e.target.value })} /></label>
            </div>
            <div className="arow2">
              <label className="afield">Début<input type="datetime-local" value={form.dtstart} onChange={(e) => setForm({ ...form, dtstart: e.target.value })} /></label>
              <label className="afield">Fin<input type="datetime-local" value={form.dtend} onChange={(e) => setForm({ ...form, dtend: e.target.value })} /></label>
            </div>
            <label className="aswitch-line"><button type="button" className={`aswitch ${form.isactive ? 'on' : ''}`} onClick={() => setForm({ ...form, isactive: !form.isactive })} /> Code actif</label>
            <div className="apreview-coupon"><span>{form.code || 'CODE'}</span><b>{label(form)}</b><small>{form.minamount ? `dès ${money(form.minamount)} d’achat` : 'sur toute la commande'}</small></div>
            {error && <p className="aerr">{error}</p>}
          </div>
        </Modal>
      )}
    </>
  );
}
