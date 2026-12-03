import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAdmin } from '../../context/AdminContext';
import { extractErrorMessage } from '../../api/client';
import '../../admin.css';

export default function Login() {
  const { token, login } = useAdmin();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (token) return <Navigate to="/admin" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-login">
      <div className="adm-login-art">
        <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=70" alt="" />
        <div><b>Digital Store</b><p>Pilotez votre boutique : commandes, stock, clients et contenu, au même endroit.</p></div>
      </div>
      <form className="adm-login-form" onSubmit={submit}>
        <img src="/logo-transparent.png" alt="Digital Store" />
        <h1>Connexion</h1>
        <p className="amuted">Accédez au back-office de la boutique.</p>
        <label className="afield">E-mail<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
        <label className="afield">Mot de passe<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>
        {error && <p className="aerr">{error}</p>}
        <button className="abtn abtn-primary" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
        <a href="/" className="amuted small">← Retour à la boutique</a>
      </form>
    </div>
  );
}
