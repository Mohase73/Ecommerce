import { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import { apiRequest, extractErrorMessage } from '../../api/client';
import type { Category } from '../../types';
import CategoryIcon, { ICONS } from '../../components/CategoryIcon';
import { img } from '../../utils/format';
import { ImageField, PageHead, Panel } from '../../components/admin/ui';

const blank: Partial<Category> = { name: '', slug: '', icon: 'shirt', image: '', description: '', sortindex: 0 };

export default function Categories() {
  const { data, reload } = useApi<Category[]>('Categories|list');
  const [form, setForm] = useState<Partial<Category> | null>(null);
  const [error, setError] = useState('');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError('');
    try {
      await apiRequest('Categories|save', { id: form.id, name: form.name, slug: form.slug, icon: form.icon, image: form.image, description: form.description, sortindex: form.sortindex || 0 });
      setForm(null);
      reload();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const remove = async (c: Category) => {
    if (!confirm(`Supprimer la catégorie « ${c.name} » ? Ses produits resteront sans catégorie.`)) return;
    await apiRequest('Categories|remove', { id: c.id }).catch((err) => alert(extractErrorMessage(err)));
    reload();
  };

  return (
    <>
      <PageHead title="Catégories" subtitle={`${data?.length ?? 0} univers dans la boutique`}>
        <button className="abtn abtn-primary" onClick={() => setForm({ ...blank, sortindex: (data?.length || 0) + 1 })}><Plus size={14} /> Nouvelle catégorie</button>
      </PageHead>
      <div className={`acat-layout ${form ? 'with-form' : ''}`}>
        <div className="acat-grid">
          {data?.map((c) => (
            <div key={c.id} className="acat">
              <div className="acat-img">{c.image ? <img src={img(c.image, 500)} alt="" /> : <CategoryIcon name={c.icon} size={28} />}<span className="acat-order">#{c.sortindex}</span></div>
              <div className="acat-body">
                <div><b><CategoryIcon name={c.icon} size={14} /> {c.name}</b><small className="amuted">{c.countproducts} produits · /{c.slug}</small></div>
                <div className="nowrap">
                  <button className="aicon-btn" onClick={() => setForm(c)} title="Modifier"><Pencil size={14} /></button>
                  <button className="aicon-btn danger" onClick={() => remove(c)} title="Supprimer"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {form && (
          <Panel title={form.id ? 'Modifier la catégorie' : 'Nouvelle catégorie'} action={<button className="aicon-btn" onClick={() => setForm(null)}><X size={14} /></button>} className="acat-form">
            <form className="aform" onSubmit={save}>
              <label className="afield">Nom *<input required value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <div className="arow2">
                <label className="afield">Slug<input value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto" /></label>
                <label className="afield">Ordre<input type="number" value={form.sortindex || 0} onChange={(e) => setForm({ ...form, sortindex: +e.target.value })} /></label>
              </div>
              <div className="afield">Icône
                <div className="aicons">
                  {Object.keys(ICONS).map((i) => <button type="button" key={i} className={form.icon === i ? 'active' : ''} onClick={() => setForm({ ...form, icon: i })}><CategoryIcon name={i} size={16} /></button>)}
                </div>
              </div>
              <div className="afield">Image<ImageField value={form.image ? [form.image] : []} onChange={(v) => setForm({ ...form, image: v[0] || '' })} /></div>
              <label className="afield">Description<textarea rows={3} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
              {error && <p className="aerr">{error}</p>}
              <div className="arow-btns"><button type="button" className="abtn" onClick={() => setForm(null)}>Annuler</button><button className="abtn abtn-primary">Enregistrer</button></div>
            </form>
          </Panel>
        )}
      </div>
    </>
  );
}
