import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container section empty">
      <h1 className="display big">404</h1>
      <p>Cette page n’existe pas ou a été déplacée.</p>
      <Link to="/" className="btn btn-dark">Retour à l’accueil</Link>
    </div>
  );
}
