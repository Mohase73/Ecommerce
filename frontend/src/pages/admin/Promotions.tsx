import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Pencil, Percent, Plus, Search, Trash2, Zap } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import { apiRequest, extractErrorMessage } from '../../api/client';
import type { Category, Product, Promotion } from '../../types';
import { img, money } from '../../utils/format';
import { Empty, PageHead } from '../../components/admin/ui';
import Countdown from '../../components/Countdown';
import { MarketingTabs, Modal, PeriodBadge, fromLocalInput, period, shortDate, toLocalInput } from '../../components/admin/marketing';

interface Form { id?: string; name: string; kind: 'flash' | 'sale'; percent: number; scope: 'all' | 'category' | 'products'; categoryid: string; productids: string[]; dtstart: string; dtend: string; isactive: boolean }

const inHours = (h: number) => toLocalInput(new Date(Date.now() + h * 3600 * 1000).toISOString());

export default function Promotions() {
  const { data, reload, setData } = useApi<Promotion[]>('Promotions|list');
  const { data: categories } = useApi<Category[]>('Categories|list');
  const { data: products } = useApi<Product[]>('Products|list');
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState('');
  const [pq, setPq] = useState('');

  const open = (p?: Promotion) => {
    setError(''); setPq('');
    setForm(p
      ? { id: p.id, name: p.name, kind: p.kind, percent: p.percent, scope: p.scope || 'all', categoryid: p.categoryid || '', productids: p.productids || [], dtstart: toLocalInput(p.dtstart), dtend: toLocalInput(p.dtend), isactive: p.isactive ?? true }
      : { name: 'Vente flash', kind: 'flash', percent: 20, scope: 'products', categoryid: categories?.[0]?.id || '', productids: [], dtstart: inHours(0), dtend: inHours(48), isactive: true });
  };

  const save = async () => {
    if (!form) return;
    try {
      await apiRequest('Promotions|save', { ...form, dtstart: fromLocalInput(form.dtstart), dtend: fromLocalInput(form.dtend), categoryid: form.categoryid || undefined });
      setForm(null);
      reload();
    } catch (e) {
      setError(extractErrorMessage(e));
    }
  };

  const toggle = async (p: Promotion) => {
    setData((data || []).map((x) => (x.id === p.id ? { ...x, isactive: !p.isactive } : x)));
    await apiRequest('Promotions|toggle', { id: p.id, isactive: !p.isactive }).catch(() => reload());
    reload();
  };

  const remove = async (p: Promotion) => {
    if (!confirm(`Supprimer « ${p.name} » ?`)) return;
    await apiRequest('Promotions|remove', { id: p.id });
    reload();
  };

  const pick = useMemo(() => (products || []).filter((p) => !pq || p.name.toLowerCase().includes(pq.toLowerCase()) || (p.categoryname || '').toLowerCase().includes(pq.toLowerCase())), [products, pq]);
  const togglePick = (id: string) => form && setForm({ ...form, productids: form.productids.includes(id) ? form.productids.filter((x) => x !== id) : [...form.productids, id] });
  const scopeText = (p: Promotion) => (p.scope === 'all' ? 'Tout le catalogue' : p.scope === 'category' ? `Rayon ${p.categoryname || ''}` : `${p.productids?.length || 0} produit(s) choisis`);

  const live = (data || []).filter((p) => period(p) === 'live');
  const others = (data || []).filter((p) => period(p) !== 'live');

  const card = (p: Promotion) => (
    <div key={p.id} className={`apromo-card ${period(p)}`}>
      <div className="apromo-top">
        <span className={`apromo-ico ${p.kind}`}>{p.kind === 'flash' ? <Zap size={16} /> : <Percent size={16} />}</span>
        <div className="apromo-name"><b>{p.name}</b><small>{p.kind === 'flash' ? 'Vente flash' : 'Soldes / promotion'} · {scopeText(p)}</small></div>
        <span className="apromo-pct">−{p.percent} %</span>
      </div>
      <div className="apromo-meta">
        <PeriodBadge item={p} />
        <span className="amuted small">{shortDate(p.dtstart)} → {shortDate(p.dtend)}</span>
        {period(p) === 'live' && <span className="small">Fin dans <b><Countdown end={p.dtend} compact /></b></span>}
        <span className="amuted small">{p.countproducts} produit(s) concerné(s) en ce moment</span>
      </div>
      <div className="apromo-actions">
        <label className="aswitch-line"><button className={`aswitch ${p.isactive ? 'on' : ''}`} onClick={() => toggle(p)} /> Activée</label>
        <a className="abtn" href={`/boutique?promo=${p.id}`} target="_blank" rel="noreferrer"><ExternalLink size={13} /> Voir</a>
        <button className="abtn" onClick={() => open(p)}><Pencil size={13} /> Modifier</button>
        <button className="aicon-btn danger" onClick={() => remove(p)}><Trash2 size={14} /></button>
      </div>
    </div>
  );

  return (
    <>
      <PageHead title="Marketing" subtitle="Codes promo, promotions, bannières et campagnes clients">
        <button className="abtn abtn-primary" onClick={() => open()}><Plus size={14} /> Nouvelle promotion</button>
      </PageHead>
      <MarketingTabs />
      <p className="ahelp">Une promotion baisse automatiquement le prix des produits concernés pendant la période choisie : le prix d’origine apparaît barré sur le site. Une <b>vente flash</b> s’affiche en plus en haut de l’accueil avec un compte à rebours.</p>

      {live.length > 0 && <h4 className="asub">En cours</h4>}
      <div className="apromo-grid">{live.map(card)}</div>
      {others.length > 0 && <h4 className="asub">Programmées et passées</h4>}
      <div className="apromo-grid">{others.map(card)}</div>
      {data && !data.length && <div className="apanel"><Empty>Aucune promotion. Lancez une vente flash sur quelques produits ou des soldes sur un rayon entier.</Empty></div>}

      {form && (
        <Modal wide title={form.id ? 'Modifier la promotion' : 'Nouvelle promotion'} onClose={() => setForm(null)} footer={<><button className="abtn" onClick={() => setForm(null)}>Annuler</button><button className="abtn abtn-primary" onClick={save}>Enregistrer</button></>}>
          <div className="aform">
            <div className="afield">Type
              <div className="aseg-cards">
                <button type="button" className={form.kind === 'flash' ? 'active' : ''} onClick={() => setForm({ ...form, kind: 'flash' })}><b><Zap size={13} /> Vente flash</b><small>Courte durée, mise en avant avec compte à rebours</small></button>
                <button type="button" className={form.kind === 'sale' ? 'active' : ''} onClick={() => setForm({ ...form, kind: 'sale' })}><b><Percent size={13} /> Soldes / promotion</b><small>Remise sur une période, carte « Offre en cours »</small></button>
              </div>
            </div>
            <div className="arow2">
              <label className="afield">Nom affiché sur le site *<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex : Soldes maison" /></label>
              <label className="afield">Remise (%) *<input type="number" min={1} max={90} value={form.percent} onChange={(e) => setForm({ ...form, percent: +e.target.value })} /></label>
            </div>
            <div className="arow2">
              <label className="afield">Début *<input type="datetime-local" value={form.dtstart} onChange={(e) => setForm({ ...form, dtstart: e.target.value })} /></label>
              <label className="afield">Fin *<input type="datetime-local" value={form.dtend} onChange={(e) => setForm({ ...form, dtend: e.target.value })} /></label>
            </div>
            <div className="apresets">
              <span className="amuted small">Durée :</span>
              {[[24, '24 h'], [72, '3 jours'], [168, '1 semaine'], [336, '2 semaines']].map(([h, l]) => (
                <button key={h} type="button" className="atag click" onClick={() => setForm({ ...form, dtstart: inHours(0), dtend: inHours(+h) })}>À partir de maintenant · {l}</button>
              ))}
            </div>
            <div className="afield">Produits concernés
              <div className="aseg">
                {([['all', 'Tout le catalogue'], ['category', 'Un rayon'], ['products', 'Produits choisis']] as const).map(([v, l]) => <button key={v} type="button" className={form.scope === v ? 'active' : ''} onClick={() => setForm({ ...form, scope: v })}>{l}</button>)}
              </div>
            </div>
            {form.scope === 'category' && (
              <select className="aselect full" value={form.categoryid} onChange={(e) => setForm({ ...form, categoryid: e.target.value })}>
                {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
            {form.scope === 'products' && (
              <div className="apicker">
                <div className="apicker-head">
                  <div className="ainput-icon"><Search size={14} /><input value={pq} onChange={(e) => setPq(e.target.value)} placeholder="Filtrer les produits…" /></div>
                  <span className="amuted small">{form.productids.length} sélectionné(s)</span>
                  {form.productids.length > 0 && <button type="button" className="alink small" onClick={() => setForm({ ...form, productids: [] })}>Tout retirer</button>}
                </div>
                <div className="apicker-list">
                  {pick.map((p) => {
                    const on = form.productids.includes(p.id);
                    const base = p.baseprice ?? p.price;
                    return (
                      <label key={p.id} className={`apicker-item ${on ? 'on' : ''}`}>
                        <input type="checkbox" checked={on} onChange={() => togglePick(p.id)} />
                        <img src={img(p.image, 80)} alt="" />
                        <span><b>{p.name}</b><small>{p.categoryname} · {money(base)} → <b>{money(Math.round((base * (100 - form.percent)) / 10000) * 100)}</b></small></span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
            <label className="aswitch-line"><button type="button" className={`aswitch ${form.isactive ? 'on' : ''}`} onClick={() => setForm({ ...form, isactive: !form.isactive })} /> Promotion activée</label>
            {error && <p className="aerr">{error}</p>}
            <p className="amuted small">Astuce : si plusieurs promotions touchent le même produit, la plus forte s’applique. Les codes promo se cumulent avec les promotions. Voir aussi <Link className="alink" to="/admin/marketing/bannieres">les bannières</Link> pour annoncer l’offre.</p>
          </div>
        </Modal>
      )}
    </>
  );
}
