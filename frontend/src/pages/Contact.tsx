import { useState } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { apiRequest, extractErrorMessage } from '../api/client';
import { useSettings } from '../context/SettingsContext';
import { waLink } from '../utils/format';
import Reveal from '../components/Reveal';

const empty = { name: '', email: '', phone: '', subject: '', body: '' };

export default function Contact() {
  const { settings } = useSettings();
  const [form, setForm] = useState(empty);
  const [state, setState] = useState<{ busy?: boolean; ok?: boolean; msg?: string }>({});
  const change = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ busy: true });
    try {
      await apiRequest('Contact|send', form);
      setForm(empty);
      setState({ ok: true, msg: 'Message envoyé ! Nous vous répondons très vite.' });
    } catch (err) {
      setState({ ok: false, msg: extractErrorMessage(err) });
    }
  };

  return (
    <div className="container section">
      <div className="contact">
        <Reveal className="contact-info">
          <span className="kicker">Contact</span>
          <h1 className="display">Parlons-en</h1>
          <p>Une question sur un article, une taille, une commande ? Notre équipe vous répond du lundi au samedi.</p>
          <dl>
            <dt>Boutique</dt><dd>{settings.address}</dd>
            <dt>Téléphone</dt><dd>{settings.phone}</dd>
            <dt>E-mail</dt><dd>{settings.email}</dd>
            <dt>Horaires</dt><dd>{settings.hours}</dd>
          </dl>
          {settings.whatsapp && <a className="btn btn-ghost" href={waLink(settings.whatsapp, 'Bonjour !')} target="_blank" rel="noreferrer"><MessageCircle size={14} /> Écrire sur WhatsApp</a>}
        </Reveal>
        <form className="form card-flat" onSubmit={submit}>
          <div className="form-row">
            <label>Nom complet *<input required value={form.name} onChange={change('name')} /></label>
            <label>E-mail *<input type="email" required value={form.email} onChange={change('email')} /></label>
          </div>
          <div className="form-row">
            <label>Téléphone<input value={form.phone} onChange={change('phone')} /></label>
            <label>Sujet<input value={form.subject} onChange={change('subject')} /></label>
          </div>
          <label>Message *<textarea required rows={6} value={form.body} onChange={change('body')} /></label>
          {state.msg && <p className={state.ok ? 'ok' : 'err'}>{state.msg}</p>}
          <button className="btn btn-dark" disabled={state.busy}><Send size={14} /> {state.busy ? 'Envoi…' : 'Envoyer'}</button>
        </form>
      </div>
    </div>
  );
}
