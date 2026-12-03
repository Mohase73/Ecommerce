import { useState } from 'react';
import { ArrowRight, MousePointerClick, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApi } from '../../utils/useApi';
import { apiRequest, extractErrorMessage } from '../../api/client';
import type { Banner, Category, Coupon, Promotion } from '../../types';
import { img } from '../../utils/format';
import { Empty, ImageField, PageHead } from '../../components/admin/ui';
import { MarketingTabs, Modal, PeriodBadge, fromLocalInput, shortDate, toLocalInput } from '../../components/admin/marketing';

type Form = Omit<Banner, 'id'> & { id?: string };

const blankSlide: Form = { kind: 'slide', title: '', subtitle: '', image: '', cta: 'Découvrir', url: '/boutique', code: '', theme: 'light', delay: 5, sortindex: 0, dtstart: '', dtend: '', isactive: true };
const blankPopup: Form = { ...blankSlide, kind: 'popup', title: 'Bienvenue !', subtitle: '-10 % sur votre première commande avec ce code.', cta: 'Je découvre', delay: 5 };

/** Mini rendering of the banner, same structure as the storefront. */
function Preview({ b }: { b: Form }) {
  if (b.kind === 'popup')
    return (
      <div className="abn-popup">
        {b.image && <img src={img(b.image, 400)} alt="" />}
        <div><b>{b.title || 'Titre'}</b><p>{b.subtitle}</p>{b.code && <span className="abn-code">{b.code}</span>}{b.cta && <span className="abn-cta">{b.cta}</span>}</div>
      </div>
    );
  return (
    <div className={`abn-slide theme-${b.theme || 'light'}`}>
      <div className="abn-text">
        {b.code && <span className="abn-code sm">Code {b.code}</span>}
        <b>{b.title || 'Titre de la bannière'}</b>
        {b.subtitle && <p>{b.subtitle}</p>}
        {b.cta && <span className="abn-cta">{b.cta} <ArrowRight size={10} /></span>}
      </div>
      <div className="abn-img">{b.image && <img src={img(b.image, 600)} alt="" />}</div>
    </div>
  );
}

export default function Banners() {
  const { data, reload, setData } = useApi<Banner[]>('Banners|list');
  const { data: categories } = useApi<Category[]>('Categories|list');
  const { data: promos } = useApi<Promotion[]>('Promotions|list');
  const { data: coupons } = useApi<Coupon[]>('Coupons|list');
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState('');

  const slides = (data || []).filter((b) => b.kind === 'slide');
  const popups = (data || []).filter((b) => b.kind === 'popup');

  const open = (b?: Banner, kind: 'slide' | 'popup' = 'slide') => {
    setError('');
    setForm(b ? { ...b, subtitle: b.subtitle || '', image: b.image || '', cta: b.cta || '', url: b.url || '', code: b.code || '', theme: b.theme || 'light', dtstart: toLocalInput(b.dtstart), dtend: toLocalInput(b.dtend) } : kind === 'popup' ? { ...blankPopup } : { ...blankSlide, sortindex: slides.length + 1 });
  };

  const save = async () => {
    if (!form) return;
    try {
      const { islive: _l, countclicks: _c, ...rest } = form as Form & { islive?: boolean; countclicks?: number; dtcreated?: string; dtupdated?: string };
      delete (rest as Record<string, unknown>).dtcreated; delete (rest as Record<string, unknown>).dtupdated;
      await apiRequest('Banners|save', { ...rest, dtstart: fromLocalInput(form.dtstart || ''), dtend: fromLocalInput(form.dtend || ''), theme: form.theme || 'light' });
      setForm(null);
      reload();
    } catch (e) {
      setError(extractErrorMessage(e));
    }
  };

  const toggle = async (b: Banner) => {
    setData((data || []).map((x) => (x.id === b.id ? { ...x, isactive: !b.isactive } : x)));
    await apiRequest('Banners|toggle', { id: b.id, isactive: !b.isactive }).catch(() => reload());
  };

  const remove = async (b: Banner) => {
    if (!confirm(`Supprimer « ${b.title} » ?`)) return;
    await apiRequest('Banners|remove', { id: b.id });
    reload();
  };

  const links = [
    { v: '/boutique', l: 'Toute la boutique' },
    { v: '/boutique?sale=1', l: 'Toutes les promotions' },
    { v: '/boutique?sort=new', l: 'Nouveautés' },
    ...(promos || []).map((p) => ({ v: `/boutique?promo=${p.id}`, l: `Promotion : ${p.name}` })),
    ...(categories || []).map((c) => ({ v: `/boutique?cat=${c.slug}`, l: `Rayon : ${c.name}` })),
  ];

  const row = (b: Banner) => (
    <div key={b.id} className={`abn-row ${b.isactive ? '' : 'off'}`}>
      <div className="abn-thumb"><Preview b={b as Form} /></div>
      <div className="abn-info">
        <b>{b.title}</b>
        <small className="amuted">{b.kind === 'slide' ? `Position ${b.sortindex} · ` : `Après ${b.delay} s · `}{b.url || 'sans lien'}{b.code ? ` · code ${b.code}` : ''}</small>
        <div className="abn-meta">
          <PeriodBadge item={b} />
          <span className="amuted small">{b.dtstart || b.dtend ? `${b.dtstart ? shortDate(b.dtstart) : 'maintenant'} → ${b.dtend ? shortDate(b.dtend) : 'sans fin'}` : 'Permanent'}</span>
          <span className="amuted small"><MousePointerClick size={12} /> {b.countclicks || 0} clic(s)</span>
        </div>
      </div>
      <div className="abn-actions">
        <button className={`aswitch ${b.isactive ? 'on' : ''}`} onClick={() => toggle(b)} aria-label="Activer" />
        <button className="aicon-btn" onClick={() => open(b)}><Pencil size={14} /></button>
        <button className="aicon-btn danger" onClick={() => remove(b)}><Trash2 size={14} /></button>
      </div>
    </div>
  );

  return (
    <>
      <PageHead title="Marketing" subtitle="Codes promo, promotions, bannières et campagnes clients">
        <button className="abtn" onClick={() => open(undefined, 'popup')}><Plus size={14} /> Pop-up</button>
        <button className="abtn abtn-primary" onClick={() => open()}><Plus size={14} /> Nouvelle bannière</button>
      </PageHead>
      <MarketingTabs />

      <div className="abn-cols">
        <section className="apanel">
          <div className="apanel-head"><h3>Carrousel de l’accueil</h3><span className="amuted small">Sans bannière active, l’accueil affiche le titre défini dans Paramètres</span></div>
          <div className="apanel-body abn-list">
            {slides.map(row)}
            {data && !slides.length && <Empty>Aucune bannière. Ajoutez-en pour annoncer vos offres en haut de l’accueil.</Empty>}
          </div>
        </section>
        <section className="apanel">
          <div className="apanel-head"><h3>Pop-up</h3><span className="amuted small">Le premier actif s’affiche, une fois par visiteur</span></div>
          <div className="apanel-body abn-list">
            {popups.map(row)}
            {data && !popups.length && <Empty>Aucun pop-up. Idéal pour une offre de bienvenue avec un code promo.</Empty>}
          </div>
        </section>
      </div>

      {form && (
        <Modal wide title={form.id ? 'Modifier' : form.kind === 'popup' ? 'Nouveau pop-up' : 'Nouvelle bannière'} onClose={() => setForm(null)} footer={<><button className="abtn" onClick={() => setForm(null)}>Annuler</button><button className="abtn abtn-primary" onClick={save}>Enregistrer</button></>}>
          <div className="abn-editor">
            <div className="aform">
              <label className="afield">Titre *<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ex : Jusqu’à -30 % sur la maison" /></label>
              <label className="afield">Texte<textarea rows={2} value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} /></label>
              <div className="arow2">
                <label className="afield">Texte du bouton<input value={form.cta} onChange={(e) => setForm({ ...form, cta: e.target.value })} /></label>
                <label className="afield">Lien du bouton
                  <select className="aselect full" value={links.some((l) => l.v === form.url) ? form.url : ''} onChange={(e) => setForm({ ...form, url: e.target.value })}>
                    <option value="">Autre (saisir ci-dessous)</option>
                    {links.map((l) => <option key={l.v} value={l.v}>{l.l}</option>)}
                  </select>
                </label>
              </div>
              {!links.some((l) => l.v === form.url) && <label className="afield">Lien personnalisé<input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="/produit/…" /></label>}
              <div className="arow2">
                <label className="afield">Code promo à afficher
                  <select className="aselect full" value={form.code || ''} onChange={(e) => setForm({ ...form, code: e.target.value })}>
                    <option value="">Aucun</option>
                    {coupons?.map((c) => <option key={c.id} value={c.code}>{c.code}{c.isactive ? '' : ' (inactif)'}</option>)}
                  </select>
                </label>
                {form.kind === 'slide' ? (
                  <label className="afield">Couleur de fond
                    <div className="aseg">{(['light', 'dark', 'blue'] as const).map((t) => <button key={t} type="button" className={form.theme === t ? 'active' : ''} onClick={() => setForm({ ...form, theme: t })}>{t === 'light' ? 'Clair' : t === 'dark' ? 'Noir' : 'Bleu'}</button>)}</div>
                  </label>
                ) : (
                  <label className="afield">Afficher après (secondes)<input type="number" min={0} max={120} value={form.delay} onChange={(e) => setForm({ ...form, delay: +e.target.value })} /></label>
                )}
              </div>
              <div className="afield">Image<ImageField value={form.image ? [form.image] : []} onChange={(v) => setForm({ ...form, image: v[0] || '' })} /></div>
              <div className="arow3">
                <label className="afield">Début<input type="datetime-local" value={form.dtstart || ''} onChange={(e) => setForm({ ...form, dtstart: e.target.value })} /></label>
                <label className="afield">Fin<input type="datetime-local" value={form.dtend || ''} onChange={(e) => setForm({ ...form, dtend: e.target.value })} /></label>
                {form.kind === 'slide' && <label className="afield">Position<input type="number" value={form.sortindex} onChange={(e) => setForm({ ...form, sortindex: +e.target.value })} /></label>}
              </div>
              <label className="aswitch-line"><button type="button" className={`aswitch ${form.isactive ? 'on' : ''}`} onClick={() => setForm({ ...form, isactive: !form.isactive })} /> Active</label>
              {error && <p className="aerr">{error}</p>}
            </div>
            <div className="abn-live"><span className="amuted small">Aperçu</span><Preview b={form} /></div>
          </div>
        </Modal>
      )}
    </>
  );
}
