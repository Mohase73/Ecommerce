import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { img, money } from '../utils/format';
import { useSettings } from '../context/SettingsContext';
import ExpressCheckout from '../components/ExpressCheckout';

/** Page /commande : même commande express que dans le panier latéral. */
export default function Checkout() {
  const { items, total } = useCart();
  const { site } = useSettings();
  return (
    <div className="container section xc-page">
      <h1 className="display">{site.checkout.title}</h1>
      {items.length > 0 && (
        <div className="xc-recap static">
          <span className="xc-thumbs">{items.slice(0, 4).map((i) => <img key={i.key} src={img(i.image, 120)} alt="" />)}</span>
          <span>{items.reduce((n, i) => n + i.qty, 0)} article(s) · <b>{money(total)}</b></span>
          <Link to="/panier"><small>Modifier</small></Link>
        </div>
      )}
      <ExpressCheckout />
      {!items.length && <Link to="/boutique" className="btn btn-ghost">Découvrir la boutique</Link>}
    </div>
  );
}
