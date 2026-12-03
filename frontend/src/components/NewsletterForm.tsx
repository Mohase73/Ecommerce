import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { apiRequest, extractErrorMessage } from '../api/client';

export default function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<{ ok?: boolean; msg?: string; busy?: boolean }>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState({ busy: true });
    try {
      await apiRequest('Newsletter|subscribe', { email });
      setEmail('');
      setState({ ok: true, msg: 'Merci, vous êtes inscrit(e) !' });
    } catch (err) {
      setState({ ok: false, msg: extractErrorMessage(err) });
    }
  };

  return (
    <form className={`newsletter ${dark ? 'dark' : ''}`} onSubmit={submit}>
      <div className="newsletter-row">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Votre adresse e-mail" aria-label="E-mail" />
        <button className="btn btn-dark" disabled={state.busy}>S’inscrire <ArrowRight size={14} /></button>
      </div>
      {state.msg && <small className={state.ok ? 'ok' : 'err'}>{state.msg}</small>}
    </form>
  );
}
