import { useEffect, useState } from 'react';
import { apiRequest, extractErrorMessage } from '../../api/client';
import type { Settings as S } from '../../types';
import { img, money } from '../../utils/format';
import { ImageField, PageHead, Panel } from '../../components/admin/ui';

export default function Settings() {
  const [form, setForm] = useState<S | null>(null);
  const [state, setState] = useState('');

  useEffect(() => { apiRequest<S>('Settings|read').then(setForm); }, []);
  if (!form) return <div className="askeleton" style={{ height: 500 }} />;

  const set = (k: keyof S) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setForm({ ...form, [k]: e.target.type === 'number' ? +e.target.value : e.target.value }); setState(''); };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('…');
    try {
      await apiRequest('Settings|save', form);
      setState('Paramètres enregistrés ✓');
    } catch (err) {
      setState(extractErrorMessage(err));
    }
  };

  return (
    <form onSubmit={save}>
      <PageHead title="Paramètres" subtitle="Informations de la boutique, livraison et page d’accueil">
        {state && <span className="amuted small">{state}</span>}
        <button className="abtn abtn-primary">Enregistrer</button>
      </PageHead>
      <div className="asettings">
        <div className="asettings-label"><h3>Boutique</h3><p>Nom, slogan et bandeau d’annonce affichés en haut du site.</p></div>
        <Panel>
          <div className="aform">
            <div className="arow2">
              <label className="afield">Nom de la boutique *<input required value={form.storename} onChange={set('storename')} /></label>
              <label className="afield">Slogan<input value={form.tagline} onChange={set('tagline')} /></label>
            </div>
            <label className="afield">Bandeau d’annonce<input value={form.announcement} onChange={set('announcement')} placeholder="Laisser vide pour masquer" /></label>
          </div>
        </Panel>

        <div className="asettings-label"><h3>Contact</h3><p>Coordonnées affichées dans le pied de page, la page contact et utilisées pour WhatsApp.</p></div>
        <Panel>
          <div className="aform">
            <div className="arow2">
              <label className="afield">Numéro WhatsApp<input value={form.whatsapp} onChange={set('whatsapp')} placeholder="22670000000 (indicatif sans +)" /></label>
              <label className="afield">Téléphone affiché<input value={form.phone} onChange={set('phone')} /></label>
            </div>
            <div className="arow2">
              <label className="afield">E-mail<input value={form.email} onChange={set('email')} /></label>
              <label className="afield">Horaires<input value={form.hours} onChange={set('hours')} /></label>
            </div>
            <label className="afield">Adresse<input value={form.address} onChange={set('address')} /></label>
          </div>
        </Panel>

        <div className="asettings-label"><h3>Livraison</h3><p>Frais appliqués automatiquement au panier et aux commandes.</p></div>
        <Panel>
          <div className="aform">
            <div className="arow2">
              <label className="afield">Frais de livraison (FCFA)<input type="number" min={0} value={form.shippingfee} onChange={set('shippingfee')} /></label>
              <label className="afield">Livraison offerte dès (FCFA)<input type="number" min={0} value={form.freeshipping} onChange={set('freeshipping')} /></label>
            </div>
            <p className="amuted small">Exemple : un panier de {money(Math.max(0, form.freeshipping - 1000))} paiera {money(form.shippingfee)} de livraison ; à partir de {money(form.freeshipping)}, elle est offerte.</p>
          </div>
        </Panel>

        <div className="asettings-label"><h3>Page d’accueil</h3><p>Grande image et textes de la bannière principale.</p></div>
        <Panel>
          <div className="aform">
            <label className="afield">Titre<input value={form.herotitle} onChange={set('herotitle')} /></label>
            <label className="afield">Sous-titre<textarea rows={2} value={form.herosubtitle} onChange={set('herosubtitle')} /></label>
            <label className="afield">Texte du bouton<input value={form.herocta} onChange={set('herocta')} /></label>
            <div className="afield">Image de fond<ImageField value={form.heroimage ? [form.heroimage] : []} onChange={(v) => setForm({ ...form, heroimage: v[0] || '' })} /></div>
            {form.heroimage && (
              <div className="ahero-preview" style={{ backgroundImage: `url(${img(form.heroimage, 1200)})` }}>
                <div><small>{form.tagline}</small><b>{form.herotitle}</b><span>{form.herocta}</span></div>
              </div>
            )}
          </div>
        </Panel>
      </div>
    </form>
  );
}
