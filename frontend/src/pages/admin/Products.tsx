import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Copy, Download, Pencil, Plus, Search, Star, Trash2, X, Zap } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import { apiRequest, extractErrorMessage } from '../../api/client';
import type { Category, Product } from '../../types';
import { img, money } from '../../utils/format';
import { Empty, PageHead } from '../../components/admin/ui';
import { downloadCsv } from './Customers';

type Draft = { price: string; oldprice: string; stock: string };

const ACTIONS: { v: string; l: string; value?: 'category' | 'percent' | 'badge' }[] = [
  { v: 'publish', l: 'Publier' },
  { v: 'unpublish', l: 'Masquer (brouillon)' },
  { v: 'feature', l: 'Mettre en vedette' },
  { v: 'unfeature', l: 'Retirer de la vedette' },
  { v: 'category', l: 'Changer de catégorie…', value: 'category' },
  { v: 'discount', l: 'Appliquer une remise permanente…', value: 'percent' },
  { v: 'restore', l: 'Annuler la remise (prix barré → prix)' },
  { v: 'badge', l: 'Définir le badge…', value: 'badge' },
  { v: 'remove', l: 'Supprimer' },
];

export default function Products() {
  const { data: products, reload, setData } = useApi<Product[]>('Products|list');
  const { data: categories } = useApi<Category[]>('Categories|list');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [stock, setStock] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [action, setAction] = useState('');
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [quick, setQuick] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const navigate = useNavigate();

  const list = useMemo(() => (products || []).filter((p) =>
    (!q || (p.name + ' ' + (p.brand || '') + ' ' + (p.sku || '')).toLowerCase().includes(q.toLowerCase())) &&
    (!cat || p.categoryid === cat) &&
    (!status || (status === 'published' ? p.ispublished : status === 'draft' ? !p.ispublished : status === 'promo' ? !!p.promoid || (p.baseoldprice || 0) > (p.baseprice || 0) : p.isfeatured)) &&
    (!stock || (stock === 'out' ? p.stock <= 0 : stock === 'low' ? p.stock > 0 && p.stock <= 5 : p.stock > 5))
  ), [products, q, cat, stock, status]);

  const flash = (msg: string) => { setNotice(msg); setTimeout(() => setNotice(''), 3500); };

  const toggle = async (p: Product, field: 'ispublished' | 'isfeatured') => {
    const v = !p[field];
    setData((products || []).map((x) => (x.id === p.id ? { ...x, [field]: v } : x)));
    await apiRequest('Products|toggle', { id: p.id, field, value: v }).catch((e) => { alert(extractErrorMessage(e)); reload(); });
  };

  const remove = async (p: Product) => {
    if (!confirm(`Supprimer « ${p.name} » ?`)) return;
    await apiRequest('Products|remove', { id: p.id }).catch((e) => alert(extractErrorMessage(e)));
    reload();
  };

  // ----- sélection & actions groupées -----
  const allChecked = list.length > 0 && list.every((p) => selected.has(p.id));
  const toggleAll = () => setSelected(allChecked ? new Set() : new Set(list.map((p) => p.id)));
  const toggleOne = (id: string) => { const s = new Set(selected); if (s.has(id)) s.delete(id); else s.add(id); setSelected(s); };
  const def = ACTIONS.find((a) => a.v === action);

  const applyBulk = async () => {
    if (!action) return;
    if (def?.value && !value.trim()) { alert('Complétez la valeur de l’action'); return; }
    if (action === 'remove' && !confirm(`Supprimer ${selected.size} produit(s) ?`)) return;
    setBusy(true);
    try {
      const n = await apiRequest<number>('Products|bulk', { ids: Array.from(selected), action, value: value.trim() || undefined });
      flash(`${n} produit(s) mis à jour`);
      setSelected(new Set()); setAction(''); setValue('');
      reload();
    } catch (e) {
      alert(extractErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  // ----- édition rapide -----
  const draftOf = (p: Product): Draft => drafts[p.id] || { price: String(p.baseprice ?? p.price), oldprice: p.baseoldprice ? String(p.baseoldprice) : '', stock: String(p.stock) };
  const setDraft = (p: Product, patch: Partial<Draft>) => setDrafts({ ...drafts, [p.id]: { ...draftOf(p), ...patch } });
  const isDirty = (p: Product) => {
    const d = drafts[p.id];
    if (!d) return false;
    return +d.price !== (p.baseprice ?? p.price) || (+d.oldprice || 0) !== (p.baseoldprice || 0) || (!p.countvariants && +d.stock !== p.stock);
  };
  const dirty = (products || []).filter(isDirty);

  const saveQuick = async () => {
    setBusy(true);
    let ok = 0;
    for (const p of dirty) {
      const d = drafts[p.id];
      try {
        await apiRequest('Products|quick', { id: p.id, price: +d.price, oldprice: +d.oldprice || 0, stock: p.countvariants ? undefined : +d.stock });
        ok++;
      } catch (e) {
        alert(`${p.name} : ${extractErrorMessage(e)}`);
      }
    }
    setBusy(false);
    setDrafts({});
    flash(`${ok} produit(s) enregistré(s)`);
    reload();
  };

  const exportCsv = () => downloadCsv('catalogue.csv', [
    ['Référence', 'Nom', 'Catégorie', 'Marque', 'Prix', 'Prix barré', 'Stock', 'Vendus', 'Publié', 'Vedette'],
    ...list.map((p) => [p.sku || '', p.name, p.categoryname || '', p.brand || '', String(p.baseprice ?? p.price), String(p.baseoldprice || ''), String(p.stock), String(p.countsold || 0), p.ispublished ? 'oui' : 'non', p.isfeatured ? 'oui' : 'non']),
  ]);

  const counts = {
    all: products?.length || 0,
    out: products?.filter((p) => p.stock <= 0).length || 0,
    draft: products?.filter((p) => !p.ispublished).length || 0,
  };

  return (
    <>
      <PageHead title="Produits" subtitle={`${counts.all} produits · ${counts.out} épuisés · ${counts.draft} brouillons`}>
        {notice && <span className="anotice"><Check size={13} /> {notice}</span>}
        <button className="abtn" onClick={exportCsv}><Download size={14} /> Exporter</button>
        <button className={`abtn ${quick ? 'abtn-on' : ''}`} onClick={() => { setQuick(!quick); setDrafts({}); }}><Pencil size={14} /> {quick ? 'Quitter l’édition rapide' : 'Édition rapide'}</button>
        <Link to="/admin/produits/nouveau" className="abtn abtn-primary"><Plus size={14} /> Nouveau produit</Link>
      </PageHead>

      <div className="apanel">
        <div className="afilters">
          <div className="ainput-icon"><Search size={14} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, marque, référence…" /></div>
          <select className="aselect" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Toutes catégories</option>
            {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="aselect" value={stock} onChange={(e) => setStock(e.target.value)}>
            <option value="">Tout stock</option><option value="in">En stock</option><option value="low">Stock bas (≤ 5)</option><option value="out">Épuisé</option>
          </select>
          <select className="aselect" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Tous statuts</option><option value="published">Publié</option><option value="draft">Brouillon</option><option value="featured">En vedette</option><option value="promo">En promotion</option>
          </select>
          <span className="amuted small aml">{list.length} affiché(s)</span>
        </div>

        {selected.size > 0 && (
          <div className="abulk">
            <b>{selected.size} sélectionné(s)</b>
            <select className="aselect" value={action} onChange={(e) => { setAction(e.target.value); setValue(''); }}>
              <option value="">Choisir une action…</option>
              {ACTIONS.map((a) => <option key={a.v} value={a.v}>{a.l}</option>)}
            </select>
            {def?.value === 'category' && (
              <select className="aselect" value={value} onChange={(e) => setValue(e.target.value)}>
                <option value="">Catégorie…</option>
                {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
            {def?.value === 'percent' && <div className="ainput-suffix"><input type="number" min={1} max={90} value={value} onChange={(e) => setValue(e.target.value)} placeholder="15" /><span>%</span></div>}
            {def?.value === 'badge' && <input className="ainput sm" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Nouveau, Top, Pack…" style={{ width: 170 }} />}
            <button className="abtn abtn-primary" disabled={!action || busy} onClick={applyBulk}>{busy ? '…' : 'Appliquer'}</button>
            <button className="abtn" onClick={() => setSelected(new Set())}><X size={14} /> Désélectionner</button>
            {action === 'discount' && <span className="amuted small">Le prix actuel devient le prix barré. Pour une promo limitée dans le temps, utilisez Marketing → Promotions.</span>}
          </div>
        )}

        {quick && (
          <div className="aquick-bar">
            <span><Pencil size={13} /> Modifiez les prix et stocks directement dans le tableau.</span>
            <span className="amuted small">{dirty.length} modification(s)</span>
            <button className="abtn" disabled={!dirty.length} onClick={() => setDrafts({})}>Annuler</button>
            <button className="abtn abtn-primary" disabled={!dirty.length || busy} onClick={saveQuick}>{busy ? 'Enregistrement…' : `Enregistrer (${dirty.length})`}</button>
          </div>
        )}

        <table className="atable">
          <thead>
            <tr>
              <th className="acheck-col"><input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="Tout sélectionner" /></th>
              <th>Produit</th><th>Catégorie</th><th>Stock</th><th className="r">Prix</th>{quick && <th className="r">Prix barré</th>}<th>Vendus</th><th>En ligne</th><th>Vedette</th><th />
            </tr>
          </thead>
          <tbody>
            {list.map((p) => {
              const d = draftOf(p);
              const base = p.baseprice ?? p.price;
              return (
                <tr key={p.id} className={`${quick ? '' : 'click'} ${selected.has(p.id) ? 'selected' : ''} ${isDirty(p) ? 'dirty' : ''}`} onClick={() => !quick && navigate(`/admin/produits/${p.id}`)}>
                  <td className="acheck-col" onClick={(e) => e.stopPropagation()}><input type="checkbox" checked={selected.has(p.id)} onChange={() => toggleOne(p.id)} aria-label={`Sélectionner ${p.name}`} /></td>
                  <td>
                    <div className="acell-img lg">
                      <img src={img(p.image, 120)} alt="" />
                      <div>
                        <b className="aw500">{p.name}</b>
                        <small className="amuted">{p.brand}{p.sku ? ' · ' + p.sku : ''}{p.countvariants ? ` · ${p.countvariants} variante${p.countvariants > 1 ? 's' : ''}` : ''}</small>
                        {p.promoid && <span className="apill tone-blue apromo"><Zap size={10} /> {p.promoname} −{p.promopercent} %</span>}
                      </div>
                    </div>
                  </td>
                  <td>{p.categoryname}</td>
                  <td onClick={(e) => quick && e.stopPropagation()}>
                    {quick && !p.countvariants
                      ? <input className="ainput sm num" type="number" min={0} value={d.stock} onChange={(e) => setDraft(p, { stock: e.target.value })} />
                      : <span className={`astock ${p.stock <= 0 ? 'out' : p.stock <= 5 ? 'low' : ''}`}>{p.stock <= 0 ? 'Épuisé' : p.stock}</span>}
                    {quick && !!p.countvariants && <Link className="alink small" to={`/admin/produits/${p.id}`}>par variante</Link>}
                  </td>
                  <td className="r" onClick={(e) => quick && e.stopPropagation()}>
                    {quick ? <input className="ainput sm num" type="number" min={0} value={d.price} onChange={(e) => setDraft(p, { price: e.target.value })} /> : (
                      <>
                        <b>{money(base)}</b>
                        {p.promoid ? <><br /><small className="atext-blue">{money(p.price)} en promo</small></> : p.baseoldprice ? <><br /><s className="amuted small">{money(p.baseoldprice)}</s></> : null}
                      </>
                    )}
                  </td>
                  {quick && <td className="r" onClick={(e) => e.stopPropagation()}><input className="ainput sm num" type="number" min={0} value={d.oldprice} placeholder="—" onChange={(e) => setDraft(p, { oldprice: e.target.value })} /></td>}
                  <td>{p.countsold || 0}</td>
                  <td onClick={(e) => e.stopPropagation()}><button className={`aswitch ${p.ispublished ? 'on' : ''}`} onClick={() => toggle(p, 'ispublished')} aria-label="Publier" /></td>
                  <td onClick={(e) => e.stopPropagation()}><button className={`astar ${p.isfeatured ? 'on' : ''}`} onClick={() => toggle(p, 'isfeatured')} aria-label="Vedette"><Star size={15} /></button></td>
                  <td className="r nowrap" onClick={(e) => e.stopPropagation()}>
                    <Link className="aicon-btn" to={`/admin/produits/${p.id}`} title="Modifier"><Pencil size={14} /></Link>
                    <Link className="aicon-btn" to={`/admin/produits/nouveau?copy=${p.id}`} title="Dupliquer"><Copy size={14} /></Link>
                    <button className="aicon-btn danger" onClick={() => remove(p)} title="Supprimer"><Trash2 size={14} /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {products && !list.length && <Empty>Aucun produit ne correspond aux filtres.</Empty>}
      </div>
    </>
  );
}
