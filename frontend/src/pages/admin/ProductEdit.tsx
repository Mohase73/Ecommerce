import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Wand2 } from 'lucide-react';
import { apiRequest, extractErrorMessage } from '../../api/client';
import { useApi } from '../../utils/useApi';
import type { Category, Product, Variant } from '../../types';
import { img, money } from '../../utils/format';
import { ImageField, PageHead, Panel } from '../../components/admin/ui';

type Form = Omit<Product, 'id' | 'categoryname' | 'categoryslug' | 'related'> & { id?: string };

const blank: Form = { name: '', slug: '', categoryid: '', brand: '', sku: '', summary: '', description: '', image: '', gallery: [], badge: '', price: 0, oldprice: null, rating: 4.5, countreviews: 0, stock: 10, isfeatured: false, ispublished: true, variants: [] };

const PRESETS: Record<string, string[]> = {
  'Vêtements (XS–XXL)': ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  'Pointures (36–45)': ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45'],
  'Enfants (2–10 ans)': ['2 ans', '4 ans', '6 ans', '8 ans', '10 ans'],
};

export default function ProductEdit() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const copy = params.get('copy');
  const isNew = !id || id === 'nouveau';
  const navigate = useNavigate();
  const { data: categories } = useApi<Category[]>('Categories|list');
  const [form, setForm] = useState<Form | null>(isNew && !copy ? blank : null);
  const [sizes, setSizes] = useState('');
  const [colors, setColors] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const src = isNew ? copy : id;
    if (!src) return;
    apiRequest<Product>('Products|read', { id: src }).then((p) => {
      const f: Form = { ...p, badge: p.badge || '', oldprice: p.oldprice || null, variants: p.variants || [] };
      if (isNew) { delete f.id; f.name += ' (copie)'; f.slug = ''; f.variants = (f.variants || []).map(({ id: _x, ...v }) => v); }
      setForm(f);
    }).catch((e) => setError(extractErrorMessage(e)));
  }, [id, copy, isNew]);

  useEffect(() => {
    if (form && !form.categoryid && categories?.length) setForm({ ...form, categoryid: categories[0].id });
  }, [categories, form]);

  if (!form) return error ? <p className="aerr">{error}</p> : <div className="askeleton" style={{ height: 500 }} />;

  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setForm({ ...form, [k]: v }); setSaved(false); };
  const variants = form.variants || [];
  const setVariant = (i: number, patch: Partial<Variant>) => set('variants', variants.map((v, k) => (k === i ? { ...v, ...patch } : v)));
  const images = [form.image, ...(form.gallery || []).filter((g) => g !== form.image)].filter(Boolean);

  const generate = () => {
    const s = sizes.split(',').map((x) => x.trim()).filter(Boolean);
    const c = colors.split(',').map((x) => x.trim()).filter(Boolean);
    const combos: Variant[] = [];
    (c.length ? c : [null]).forEach((color) => (s.length ? s : [null]).forEach((size) => {
      if (!size && !color) return;
      const exists = variants.find((v) => (v.size || null) === size && (v.color || null) === color);
      combos.push(exists || { size, color, colorhex: variants.find((v) => v.color === color)?.colorhex || '#cccccc', stock: 0, sku: '', price: null });
    }));
    set('variants', combos);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!images.length) { setError('Ajoutez au moins une image'); return; }
    setBusy(true);
    setError('');
    try {
      const payload = { ...form, image: images[0], gallery: images, oldprice: form.oldprice || 0, variants: variants.map((v) => ({ ...v, price: v.price || 0 })) };
      delete (payload as any).countvariants; delete (payload as any).sizes; delete (payload as any).colors; delete (payload as any).countsold; delete (payload as any).dtcreated;
      const newId = await apiRequest<string>('Products|save', payload);
      setSaved(true);
      if (isNew) navigate(`/admin/produits/${newId}`, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const totalStock = variants.length ? variants.reduce((n, v) => n + (+v.stock || 0), 0) : form.stock;

  return (
    <form onSubmit={save}>
      <Link to="/admin/produits" className="aback"><ArrowLeft size={14} /> Produits</Link>
      <PageHead title={isNew ? 'Nouveau produit' : form.name} subtitle={isNew ? 'Ajoutez un article à votre catalogue' : `Réf. ${form.sku || '—'}`}>
        {!isNew && <a className="abtn" href={`/produit/${form.slug}`} target="_blank" rel="noreferrer">Voir en ligne</a>}
        <button className="abtn abtn-primary" disabled={busy}>{busy ? 'Enregistrement…' : saved ? 'Enregistré ✓' : 'Enregistrer'}</button>
      </PageHead>
      {error && <p className="aerr">{error}</p>}

      <div className="agrid-2-1">
        <div className="astack">
          <Panel title="Informations générales">
            <div className="aform">
              <label className="afield">Nom du produit *<input required value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex : Robe fleurie Saint-Louis" /></label>
              <label className="afield">Résumé<input value={form.summary || ''} onChange={(e) => set('summary', e.target.value)} placeholder="Une phrase d’accroche" /></label>
              <label className="afield">Description<textarea rows={5} value={form.description || ''} onChange={(e) => set('description', e.target.value)} /></label>
            </div>
          </Panel>

          <Panel title="Médias" action={<span className="amuted small">La première image est l’image principale</span>}>
            <ImageField multiple value={images} onChange={(v) => { setForm({ ...form, image: v[0] || '', gallery: v }); setSaved(false); }} />
          </Panel>

          <Panel title="Prix">
            <div className="arow3">
              <label className="afield">Prix de vente (FCFA) *<input type="number" min={0} required value={form.price} onChange={(e) => set('price', +e.target.value)} /></label>
              <label className="afield">Prix barré<input type="number" min={0} value={form.oldprice || ''} onChange={(e) => set('oldprice', +e.target.value || null)} placeholder="Optionnel" /></label>
              <div className="afield">Remise<div className="astatic">{form.oldprice && form.oldprice > form.price ? `-${Math.round((1 - form.price / form.oldprice) * 100)} %` : '—'}</div></div>
            </div>
          </Panel>

          <Panel title="Variantes" action={<span className="amuted small">Tailles, couleurs et stock par option</span>}>
            <div className="avar-gen">
              <label className="afield">Tailles<input value={sizes} onChange={(e) => setSizes(e.target.value)} placeholder="S, M, L, XL" /></label>
              <label className="afield">Couleurs<input value={colors} onChange={(e) => setColors(e.target.value)} placeholder="Noir, Blanc" /></label>
              <button type="button" className="abtn" onClick={generate}><Wand2 size={14} /> Générer</button>
            </div>
            <div className="apresets">
              {Object.entries(PRESETS).map(([k, v]) => <button type="button" key={k} className="atag click" onClick={() => setSizes(v.join(', '))}>{k}</button>)}
              {variants.length > 0 && <button type="button" className="atag click" onClick={() => { setSizes(Array.from(new Set(variants.map((v) => v.size).filter(Boolean))).join(', ')); setColors(Array.from(new Set(variants.map((v) => v.color).filter(Boolean))).join(', ')); }}>Reprendre l’existant</button>}
            </div>
            {variants.length > 0 ? (
              <table className="atable compact">
                <thead><tr><th>Taille</th><th>Couleur</th><th>Réf.</th><th>Prix spécifique</th><th>Stock</th><th /></tr></thead>
                <tbody>
                  {variants.map((v, i) => (
                    <tr key={i}>
                      <td><input className="ainput sm" value={v.size || ''} onChange={(e) => setVariant(i, { size: e.target.value })} /></td>
                      <td><div className="acolor"><input type="color" value={v.colorhex || '#cccccc'} onChange={(e) => setVariant(i, { colorhex: e.target.value })} /><input className="ainput sm" value={v.color || ''} onChange={(e) => setVariant(i, { color: e.target.value })} /></div></td>
                      <td><input className="ainput sm" value={v.sku || ''} onChange={(e) => setVariant(i, { sku: e.target.value })} /></td>
                      <td><input className="ainput sm" type="number" min={0} value={v.price || ''} placeholder={money(form.price)} onChange={(e) => setVariant(i, { price: +e.target.value || null })} /></td>
                      <td><input className={`ainput sm ${!+v.stock ? 'warn' : ''}`} type="number" min={0} value={v.stock} onChange={(e) => setVariant(i, { stock: +e.target.value })} /></td>
                      <td><button type="button" className="aicon-btn danger" onClick={() => set('variants', variants.filter((_, k) => k !== i))}><Trash2 size={14} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="amuted small">Aucune variante : le produit est vendu tel quel, avec un stock unique.</p>}
            <button type="button" className="abtn" onClick={() => set('variants', [...variants, { size: '', color: '', colorhex: '#cccccc', stock: 0 }])}><Plus size={14} /> Ajouter une ligne</button>
          </Panel>
        </div>

        <div className="astack">
          <Panel title="Statut">
            <label className="aswitch-line"><button type="button" className={`aswitch ${form.ispublished ? 'on' : ''}`} onClick={() => set('ispublished', !form.ispublished)} /> {form.ispublished ? 'Publié sur la boutique' : 'Brouillon (masqué)'}</label>
            <label className="aswitch-line"><button type="button" className={`aswitch ${form.isfeatured ? 'on' : ''}`} onClick={() => set('isfeatured', !form.isfeatured)} /> Mettre en avant (accueil)</label>
          </Panel>
          <Panel title="Organisation">
            <div className="aform">
              <label className="afield">Catégorie *
                <select className="aselect full" required value={form.categoryid} onChange={(e) => set('categoryid', e.target.value)}>
                  {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label className="afield">Marque<input value={form.brand || ''} onChange={(e) => set('brand', e.target.value)} /></label>
              <label className="afield">Badge<input value={form.badge || ''} onChange={(e) => set('badge', e.target.value)} placeholder="Nouveau, Fait main, Pack…" /></label>
              <div className="arow2">
                <label className="afield">Référence<input value={form.sku || ''} onChange={(e) => set('sku', e.target.value)} /></label>
                <label className="afield">Slug<input value={form.slug || ''} onChange={(e) => set('slug', e.target.value)} placeholder="auto" /></label>
              </div>
            </div>
          </Panel>
          <Panel title="Stock">
            {variants.length ? (
              <div className="astatic big">{totalStock} <small>unités sur {variants.length} variantes</small></div>
            ) : (
              <label className="afield">Quantité en stock<input type="number" min={0} value={form.stock} onChange={(e) => set('stock', +e.target.value)} /></label>
            )}
          </Panel>
          <Panel title="Avis affichés">
            <div className="arow2">
              <label className="afield">Note (0–5)<input type="number" step="0.1" min={0} max={5} value={form.rating} onChange={(e) => set('rating', +e.target.value)} /></label>
              <label className="afield">Nb d’avis<input type="number" min={0} value={form.countreviews} onChange={(e) => set('countreviews', +e.target.value)} /></label>
            </div>
          </Panel>
          {images[0] && (
            <Panel title="Aperçu">
              <div className="apreview"><img src={img(images[0], 400)} alt="" /><b>{form.name || 'Nom du produit'}</b><span>{money(form.price)}</span></div>
            </Panel>
          )}
        </div>
      </div>
    </form>
  );
}
