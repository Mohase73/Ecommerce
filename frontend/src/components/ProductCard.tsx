import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Star, Zap } from 'lucide-react';
import type { Product } from '../types';
import { discount, img, money } from '../utils/format';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product: p, index = 0 }: { product: Product; index?: number }) {
  const { add } = useCart();
  const navigate = useNavigate();
  const off = discount(p.price, p.oldprice);
  const second = p.gallery && p.gallery.length > 1 ? p.gallery[1] : null;
  const hasVariants = (p.countvariants || 0) > 0;
  const soldout = p.stock <= 0;
  const flash = p.promokind === 'flash';

  const quick = () => (hasVariants ? navigate(`/produit/${p.slug}`) : add(p));

  return (
    <motion.article className="pcard" initial={{ opacity: 0, y: 30, scale: 0.96, filter: 'blur(10px)' }} whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: 0.7, delay: (index % 5) * 0.07, ease: [0.16, 1, 0.3, 1] }}>
      <div className="pcard-media">
        <Link to={`/produit/${p.slug}`} aria-label={p.name}>
          <img src={img(p.image, 600)} alt={p.name} loading="lazy" />
          {second && <img className="pcard-alt" src={img(second, 600)} alt="" loading="lazy" />}
        </Link>
        <div className="pcard-badges">
          {soldout && <span className="badge badge-dark">Épuisé</span>}
          {!soldout && flash && <span className="badge badge-flash"><Zap size={11} /> Flash</span>}
          {!soldout && off > 0 && <span className="badge badge-sale">-{off}%</span>}
          {!soldout && !flash && p.badge && !p.badge.startsWith('-') && <span className="badge">{p.badge}</span>}
        </div>
      </div>
      <div className="pcard-body">
        <span className="pcard-cat">{p.categoryname}</span>
        <Link to={`/produit/${p.slug}`} className="pcard-title">{p.name}</Link>
        <div className="pcard-meta">
          <span><Star size={11} /> {p.rating.toFixed(1)}</span>
          {!!p.colors?.length && p.colors.length > 1 && <span>{p.colors.length} coloris</span>}
        </div>
        <div className="pcard-foot">
          <div className="pcard-price">
            <span className={off ? 'sale' : ''}>{money(p.price)}</span>
            {off > 0 && <s>{money(p.oldprice!)}</s>}
          </div>
          {!soldout && (
            <button className="pcard-quick" onClick={quick} aria-label={hasVariants ? `Choisir les options de ${p.name}` : `Ajouter ${p.name} au panier`}>
              <Plus size={14} /><span>{hasVariants ? 'Choisir' : 'Ajouter'}</span>
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
