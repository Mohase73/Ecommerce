import { useEffect, useState, ReactNode } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { apiRequest, extractErrorMessage } from '../../api/client';
import type { Settings } from '../../types';
import { ImageField, PageHead, Panel } from '../../components/admin/ui';
import { normalizeSite } from '../../context/SettingsContext';
import { PERK_ICONS, SECTION_LABELS, SITE_DEFAULTS, SiteContent } from '../../siteContent';

type Tab = 'brand' | 'home' | 'flash' | 'order' | 'footer' | 'about';
const TABS: { k: Tab; l: string }[] = [
  { k: 'brand', l: 'Logo & en-tête' },
  { k: 'home', l: 'Accueil' },
  { k: 'flash', l: 'Vente flash & produits' },
  { k: 'order', l: 'Fiche produit & commande' },
  { k: 'footer', l: 'Pied de page' },
  { k: 'about', l: 'Page À propos' },
];

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

function Text({ label, value, onChange, area, hint, placeholder }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; hint?: string; placeholder?: string }) {
  return (
    <label className="afield">{label}
      {area ? <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} /> : <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />}
      {hint && <small className="amuted">{hint}</small>}
    </label>
  );
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: ReactNode }) {
  return <label className="aswitch-line"><button type="button" className={`aswitch ${on ? 'on' : ''}`} onClick={() => onChange(!on)} /> {label}</label>;
}

function Block({ title, text, children, onReset }: { title: string; text: string; children: ReactNode; onReset?: () => void }) {
  return (
    <>
      <div className="asettings-label"><h3>{title}</h3><p>{text}</p>{onReset && <button type="button" className="ase-reset" onClick={onReset}><RotateCcw size={12} /> Texte d’origine</button>}</div>
      <Panel><div className="aform">{children}</div></Panel>
    </>
  );
}

function move<T>(list: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const c = [...list];
  [c[i], c[j]] = [c[j], c[i]];
  return c;
}

/** Admin → Site public : textes, logo, ordre des sections de l'accueil, avantages, commande, pied de page, à propos. */
export default function SiteEditor() {
  const [site, setSite] = useState<SiteContent | null>(null);
  const [tab, setTab] = useState<Tab>('brand');
  const [state, setState] = useState('');
  const [dirty, setDirty] = useState(false);

  useEffect(() => { apiRequest<Settings>('Settings|read').then((s) => setSite(normalizeSite(s.site))); }, []);
  if (!site) return <div className="askeleton" style={{ height: 500 }} />;

  const up = (fn: (d: SiteContent) => void) => { const c = clone(site); fn(c); setSite(c); setDirty(true); setState(''); };
  const D = SITE_DEFAULTS;

  const save = async () => {
    setState('Enregistrement…');
    try {
      await apiRequest('Site|save', { data: JSON.stringify(site) });
      setState('Enregistré ✓ — visible sur le site');
      setDirty(false);
    } catch (e) {
      setState(extractErrorMessage(e));
    }
  };

  const H = site.home;

  return (
    <>
      <PageHead title="Site public" subtitle="Modifiez les textes, le logo et l’organisation de la boutique en ligne">
        {state && <span className="amuted small">{state}</span>}
        <a className="abtn" href="/" target="_blank" rel="noreferrer"><ExternalLink size={14} /> Voir le site</a>
        <button className="abtn abtn-primary" onClick={save} disabled={!dirty}>Enregistrer</button>
      </PageHead>

      <div className="ase-tabs">{TABS.map((t) => <button key={t.k} className={tab === t.k ? 'active' : ''} onClick={() => setTab(t.k)}>{t.l}</button>)}</div>

      <div className="asettings">
        {tab === 'brand' && (
          <>
            <Block title="Logo" text="Image du logo et nom affichés dans l’en-tête et le pied de page. Le 2ᵉ mot s’affiche en bleu." onReset={() => up((d) => { d.brand = clone(D.brand); })}>
              <div className="afield">Image du logo<ImageField value={site.brand.logo ? [site.brand.logo] : []} onChange={(v) => up((d) => { d.brand.logo = v[0] || ''; })} /></div>
              <div className="arow2">
                <Text label="Nom (1ᵉʳ mot)" value={site.brand.name1} onChange={(v) => up((d) => { d.brand.name1 = v; })} />
                <Text label="Nom (2ᵉ mot, en bleu)" value={site.brand.name2} onChange={(v) => up((d) => { d.brand.name2 = v; })} />
              </div>
              <div className="ase-logo">{site.brand.logo && <img src={site.brand.logo} alt="" />}<b>{site.brand.name1} <em>{site.brand.name2}</em></b></div>
            </Block>
            <Block title="En-tête" text="Barre du haut du site : bouton du menu, recherche et liens à droite." onReset={() => up((d) => { d.header = clone(D.header); })}>
              <div className="arow2">
                <Text label="Bouton du menu" value={site.header.menuLabel} onChange={(v) => up((d) => { d.header.menuLabel = v; })} />
                <Text label="Texte de la recherche" value={site.header.search} onChange={(v) => up((d) => { d.header.search = v; })} />
              </div>
              <Switch on={site.header.promos} onChange={(v) => up((d) => { d.header.promos = v; })} label="Afficher le lien Promos" />
              {site.header.promos && <div className="arow2"><Text label="Petit texte" value={site.header.promosSmall} onChange={(v) => up((d) => { d.header.promosSmall = v; })} /><Text label="Lien" value={site.header.promosLabel} onChange={(v) => up((d) => { d.header.promosLabel = v; })} /></div>}
              <Switch on={site.header.contact} onChange={(v) => up((d) => { d.header.contact = v; })} label="Afficher le lien Contact" />
              {site.header.contact && <div className="arow2"><Text label="Petit texte" value={site.header.contactSmall} onChange={(v) => up((d) => { d.header.contactSmall = v; })} /><Text label="Lien" value={site.header.contactLabel} onChange={(v) => up((d) => { d.header.contactLabel = v; })} /></div>}
              <p className="amuted small">Le bandeau d’annonce tout en haut et les coordonnées se règlent dans Paramètres.</p>
            </Block>
          </>
        )}

        {tab === 'home' && (
          <>
            <Block title="Sections de l’accueil" text="Affichez, masquez et réordonnez les blocs de la page d’accueil." onReset={() => up((d) => { d.home.sections = clone(D.home.sections); })}>
              <div className="ase-list">
                {H.sections.map((s, i) => (
                  <div key={s.id} className={`ase-row ${s.on ? '' : 'off'}`}>
                    <span className="ase-num">{i + 1}</span>
                    <b>{SECTION_LABELS[s.id]}</b>
                    <button type="button" className="aicon-btn" disabled={i === 0} onClick={() => up((d) => { d.home.sections = move(d.home.sections, i, -1); })} aria-label="Monter"><ArrowUp size={14} /></button>
                    <button type="button" className="aicon-btn" disabled={i === H.sections.length - 1} onClick={() => up((d) => { d.home.sections = move(d.home.sections, i, 1); })} aria-label="Descendre"><ArrowDown size={14} /></button>
                    <button type="button" className={`aswitch ${s.on ? 'on' : ''}`} onClick={() => up((d) => { d.home.sections[i].on = !s.on; })} aria-label="Afficher" />
                  </div>
                ))}
              </div>
              <p className="amuted small">Les images du carrousel se gèrent dans Marketing → Bannières.</p>
            </Block>

            <Block title="Tuiles à côté de la bannière" text="Deux encadrés à droite du carrousel. Si les deux sont masqués, la bannière prend toute la largeur." onReset={() => up((d) => { d.home.tiles = clone(D.home.tiles); })}>
              <Switch on={H.tiles.whatsapp.on} onChange={(v) => up((d) => { d.home.tiles.whatsapp.on = v; })} label={<b>Tuile WhatsApp (noire)</b>} />
              {H.tiles.whatsapp.on && (
                <div className="arow3">
                  <Text label="Petit texte" value={H.tiles.whatsapp.small} onChange={(v) => up((d) => { d.home.tiles.whatsapp.small = v; })} />
                  <Text label="Titre" value={H.tiles.whatsapp.title} onChange={(v) => up((d) => { d.home.tiles.whatsapp.title = v; })} />
                  <Text label="Lien" value={H.tiles.whatsapp.cta} onChange={(v) => up((d) => { d.home.tiles.whatsapp.cta = v; })} />
                </div>
              )}
              <Switch on={H.tiles.welcome.on} onChange={(v) => up((d) => { d.home.tiles.welcome.on = v; })} label={<b>Tuile offre (blanche)</b>} />
              {H.tiles.welcome.on && (
                <>
                  <div className="arow3">
                    <Text label="Petit texte" value={H.tiles.welcome.small} onChange={(v) => up((d) => { d.home.tiles.welcome.small = v; })} />
                    <Text label="Titre" value={H.tiles.welcome.title} onChange={(v) => up((d) => { d.home.tiles.welcome.title = v; })} />
                    <Text label="Code promo affiché" value={H.tiles.welcome.code} onChange={(v) => up((d) => { d.home.tiles.welcome.code = v.toUpperCase(); })} hint="Vide = code du pop-up" />
                  </div>
                  <div className="arow2">
                    <Text label="Lien" value={H.tiles.welcome.cta} onChange={(v) => up((d) => { d.home.tiles.welcome.cta = v; })} />
                    <Text label="Adresse du lien" value={H.tiles.welcome.url} onChange={(v) => up((d) => { d.home.tiles.welcome.url = v; })} placeholder="/boutique" />
                  </div>
                </>
              )}
            </Block>

            <Block title="Avantages" text="Bandeau sous la bannière. {livraison} affiche le seuil de livraison offerte et {frais} les frais de livraison." onReset={() => up((d) => { d.home.perks = clone(D.home.perks); })}>
              <div className="ase-list">
                {H.perks.map((p, i) => (
                  <div key={i} className="ase-item">
                    <select className="aselect" value={p.icon} onChange={(e) => up((d) => { d.home.perks[i].icon = e.target.value as typeof p.icon; })}>{PERK_ICONS.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}</select>
                    <input value={p.title} onChange={(e) => up((d) => { d.home.perks[i].title = e.target.value; })} placeholder="Titre" />
                    <input value={p.text} onChange={(e) => up((d) => { d.home.perks[i].text = e.target.value; })} placeholder="Texte" />
                    <button type="button" className="aicon-btn" disabled={i === 0} onClick={() => up((d) => { d.home.perks = move(d.home.perks, i, -1); })}><ArrowUp size={14} /></button>
                    <button type="button" className="aicon-btn danger" onClick={() => up((d) => { d.home.perks.splice(i, 1); })}><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>
              {H.perks.length < 6 && <button type="button" className="abtn" onClick={() => up((d) => { d.home.perks.push({ icon: 'star', title: 'Nouvel avantage', text: '' }); })}><Plus size={14} /> Ajouter un avantage</button>}
            </Block>

            <Block title="Catégories" text="Titre de la section des catégories (les catégories elles-mêmes se gèrent dans Catalogue)." onReset={() => up((d) => { d.home.categories = clone(D.home.categories); })}>
              <div className="arow2">
                <Text label="Titre" value={H.categories.title} onChange={(v) => up((d) => { d.home.categories.title = v; })} />
                <Text label="Lien à droite" value={H.categories.link} onChange={(v) => up((d) => { d.home.categories.link = v; })} hint="Vide pour masquer" />
              </div>
            </Block>
          </>
        )}

        {tab === 'flash' && (
          <>
            <Block title="Vente flash" text="Textes de la section (les produits, la remise et la date de fin se règlent dans Marketing → Promotions). {n} = nombre d’articles." onReset={() => up((d) => { d.home.flash = clone(D.home.flash); })}>
              <div className="arow2">
                <Text label="Étiquette" value={H.flash.tag} onChange={(v) => up((d) => { d.home.flash.tag = v; })} />
                <Text label="Étiquette sur la photo" value={H.flash.star} onChange={(v) => up((d) => { d.home.flash.star = v; })} />
              </div>
              <Text label="Texte sous la remise" value={H.flash.text} onChange={(v) => up((d) => { d.home.flash.text = v; })} />
              <div className="arow2">
                <Text label="Bouton" value={H.flash.cta} onChange={(v) => up((d) => { d.home.flash.cta = v; })} />
                <label className="afield">Nombre de produits présentés<input type="number" min={2} max={10} value={H.flash.count} onChange={(e) => up((d) => { d.home.flash.count = +e.target.value; })} /></label>
              </div>
            </Block>
            <Block title="Produits en onglets" text="Onglets de produits de l’accueil : renommez, masquez ou réordonnez-les." onReset={() => up((d) => { d.home.products = clone(D.home.products); })}>
              <div className="ase-list">
                {H.products.tabs.map((t, i) => (
                  <div key={t.key} className={`ase-row ${t.on ? '' : 'off'}`}>
                    <span className="ase-num">{i + 1}</span>
                    <input value={t.label} onChange={(e) => up((d) => { d.home.products.tabs[i].label = e.target.value; })} />
                    <small className="amuted">{t.key === 'new' ? 'plus récents' : t.key === 'popular' ? 'plus vendus' : 'en promotion'}</small>
                    <button type="button" className="aicon-btn" disabled={i === 0} onClick={() => up((d) => { d.home.products.tabs = move(d.home.products.tabs, i, -1); })}><ArrowUp size={14} /></button>
                    <button type="button" className={`aswitch ${t.on ? 'on' : ''}`} onClick={() => up((d) => { d.home.products.tabs[i].on = !t.on; })} />
                  </div>
                ))}
              </div>
              <div className="arow2">
                <label className="afield">Nombre de produits affichés<input type="number" min={1} max={30} value={H.products.count} onChange={(e) => up((d) => { d.home.products.count = +e.target.value; })} /></label>
                <Text label="Lien à droite" value={H.products.link} onChange={(v) => up((d) => { d.home.products.link = v; })} hint="Vide pour masquer" />
              </div>
            </Block>
          </>
        )}

        {tab === 'order' && (
          <>
            <Block title="Fiche produit" text="Boutons et textes des onglets d’information. {livraison} = seuil de livraison offerte, {frais} = frais de livraison." onReset={() => up((d) => { d.product = clone(D.product); })}>
              <div className="arow2">
                <Text label="Bouton principal" value={site.product.buyNow} onChange={(v) => up((d) => { d.product.buyNow = v; })} />
                <Text label="Bouton secondaire" value={site.product.addToCart} onChange={(v) => up((d) => { d.product.addToCart = v; })} />
              </div>
              <Text area label="Livraison & paiement" value={site.product.shipping} onChange={(v) => up((d) => { d.product.shipping = v; })} />
              <Text area label="Retours" value={site.product.returns} onChange={(v) => up((d) => { d.product.returns = v; })} />
            </Block>
            <Block title="Commande" text="Formulaire de commande express. {telephone} et {nom} sont remplacés par les infos du client." onReset={() => up((d) => { d.checkout = clone(D.checkout); })}>
              <label className="afield">Villes de livraison (une par ligne, la 1ʳᵉ est proposée par défaut)
                <textarea rows={5} value={site.checkout.cities.join('\n')} onChange={(e) => up((d) => { d.checkout.cities = e.target.value.split('\n').map((x) => x.trimStart()).filter((x, k, a) => x || k === a.length - 1); })} />
              </label>
              <div className="arow2">
                <Text label="Titre" value={site.checkout.title} onChange={(v) => up((d) => { d.checkout.title = v; })} />
                <Text label="Bouton" value={site.checkout.button} onChange={(v) => up((d) => { d.checkout.button = v; })} />
              </div>
              <Text label="Mention sous le bouton" value={site.checkout.note} onChange={(v) => up((d) => { d.checkout.note = v; })} hint="Vide pour masquer" />
              <Text area label="Message après la commande" value={site.checkout.thanks} onChange={(v) => up((d) => { d.checkout.thanks = v; })} />
            </Block>
          </>
        )}

        {tab === 'footer' && (
          <Block title="Pied de page" text="Inscription aux offres, colonnes, moyens de paiement et réseaux sociaux. Le slogan et les coordonnées se règlent dans Paramètres." onReset={() => up((d) => { d.footer = clone(D.footer); })}>
            <Text label="Titre de l’inscription aux offres" value={site.footer.newsletter} onChange={(v) => up((d) => { d.footer.newsletter = v; })} />
            <Text label="Texte de l’inscription" value={site.footer.newsletterText} onChange={(v) => up((d) => { d.footer.newsletterText = v; })} hint="Vide pour masquer" />
            <div className="arow3">
              <Text label="Colonne 1" value={site.footer.col1} onChange={(v) => up((d) => { d.footer.col1 = v; })} />
              <Text label="Colonne 2" value={site.footer.col2} onChange={(v) => up((d) => { d.footer.col2 = v; })} />
              <Text label="Colonne 3" value={site.footer.col3} onChange={(v) => up((d) => { d.footer.col3 = v; })} />
            </div>
            <Text label="Moyens de paiement (séparés par des virgules)" value={site.footer.payments.join(', ')} onChange={(v) => up((d) => { d.footer.payments = v.split(',').map((x) => x.trim()).filter(Boolean); })} hint="Vide pour masquer" />
            <div className="afield">Informations de l’entreprise <small className="amuted">Affichées dans la bande « Informations légales » du pied de page ; laissez vide ce qui ne s’applique pas.</small></div>
            <div className="arow2">
              <Text label="Raison sociale" value={site.footer.company.name} onChange={(v) => up((d) => { d.footer.company.name = v; })} />
              <Text label="Forme / capital" value={site.footer.company.legal} onChange={(v) => up((d) => { d.footer.company.legal = v; })} placeholder="SARL au capital de …" />
            </div>
            <div className="arow2">
              <Text label="N° RCCM" value={site.footer.company.rccm} onChange={(v) => up((d) => { d.footer.company.rccm = v; })} />
              <Text label="N° IFU" value={site.footer.company.ifu} onChange={(v) => up((d) => { d.footer.company.ifu = v; })} />
            </div>
            <div className="arow2">
              <Text label="Siège social" value={site.footer.company.address} onChange={(v) => up((d) => { d.footer.company.address = v; })} />
              <Text label="Autre mention" value={site.footer.company.extra} onChange={(v) => up((d) => { d.footer.company.extra = v; })} placeholder="Ex : agrément, n° de TVA…" />
            </div>
            <div className="afield">Réseaux sociaux <small className="amuted">Collez l’adresse de vos pages ; une icône apparaît pour chaque lien rempli.</small></div>
            <div className="arow2">
              <Text label="Facebook" value={site.footer.socials.facebook} onChange={(v) => up((d) => { d.footer.socials.facebook = v.trim(); })} placeholder="https://facebook.com/…" />
              <Text label="Instagram" value={site.footer.socials.instagram} onChange={(v) => up((d) => { d.footer.socials.instagram = v.trim(); })} placeholder="https://instagram.com/…" />
            </div>
            <div className="arow2">
              <Text label="TikTok" value={site.footer.socials.tiktok} onChange={(v) => up((d) => { d.footer.socials.tiktok = v.trim(); })} placeholder="https://tiktok.com/@…" />
              <Text label="YouTube" value={site.footer.socials.youtube} onChange={(v) => up((d) => { d.footer.socials.youtube = v.trim(); })} placeholder="https://youtube.com/@…" />
            </div>
            <Switch on={site.footer.admin} onChange={(v) => up((d) => { d.footer.admin = v; })} label="Afficher le lien « Espace admin »" />
          </Block>
        )}

        {tab === 'about' && (
          <Block title="Page À propos" text="Présentation de la boutique et ses engagements." onReset={() => up((d) => { d.about = clone(D.about); })}>
            <div className="arow2">
              <Text label="Petit titre" value={site.about.kicker} onChange={(v) => up((d) => { d.about.kicker = v; })} />
              <Text label="Bouton en bas" value={site.about.cta} onChange={(v) => up((d) => { d.about.cta = v; })} />
            </div>
            <Text label="Titre" value={site.about.title} onChange={(v) => up((d) => { d.about.title = v; })} />
            <Text area label="Présentation" value={site.about.intro} onChange={(v) => up((d) => { d.about.intro = v; })} />
            <div className="afield">Engagements</div>
            <div className="ase-list">
              {site.about.values.map((x, i) => (
                <div key={i} className="ase-item two">
                  <input value={x.title} onChange={(e) => up((d) => { d.about.values[i].title = e.target.value; })} placeholder="Titre" />
                  <input value={x.text} onChange={(e) => up((d) => { d.about.values[i].text = e.target.value; })} placeholder="Texte" />
                  <button type="button" className="aicon-btn" disabled={i === 0} onClick={() => up((d) => { d.about.values = move(d.about.values, i, -1); })}><ArrowUp size={14} /></button>
                  <button type="button" className="aicon-btn danger" onClick={() => up((d) => { d.about.values.splice(i, 1); })}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
            {site.about.values.length < 8 && <button type="button" className="abtn" onClick={() => up((d) => { d.about.values.push({ title: 'Nouvel engagement', text: '' }); })}><Plus size={14} /> Ajouter</button>}
          </Block>
        )}
      </div>
    </>
  );
}
