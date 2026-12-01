import { Cpu, Headphones, HardDrive, Keyboard, Laptop, Monitor, ShoppingCart, type LucideIcon } from 'lucide-react';
import type { Product } from '../types';
import { formatPrice } from '../utils/format';

// Une icône et une teinte par catégorie (utilisées quand le produit n'a pas d'image)
const CATEGORY_STYLE: Record<string, { icon: LucideIcon; tone: string }> = {
  Ordinateurs: { icon: Laptop, tone: 'tone-blue' },
  'Écrans': { icon: Monitor, tone: 'tone-teal' },
  'Périphériques': { icon: Keyboard, tone: 'tone-violet' },
  Composants: { icon: Cpu, tone: 'tone-amber' },
  Stockage: { icon: HardDrive, tone: 'tone-slate' },
  Audio: { icon: Headphones, tone: 'tone-rose' },
};

export const categoryStyle = (c: string) => CATEGORY_STYLE[c] ?? CATEGORY_STYLE.Ordinateurs;

interface Props {
  product: Product;
  onAdd: (productId: string) => void;
}

/** Carte produit : visuel, infos, état du stock et bouton d'ajout au panier. */
export default function ProductCard({ product, onAdd }: Props) {
  const { icon: Icon, tone } = categoryStyle(product.category);
  const outOfStock = product.stock === 0;
  return (
    <article className="card product">
      <div className={`product__visual ${tone}`}>
        {product.image ? <img src={product.image} alt={product.name} loading="lazy" /> : <Icon size={56} strokeWidth={1.4} />}
        {outOfStock && <span className="tag tag--out">Rupture de stock</span>}
        {!outOfStock && product.stock <= 5 && <span className="tag tag--low">Plus que {product.stock}</span>}
      </div>
      <div className="product__body">
        <span className="product__category">{product.category}</span>
        <h3 className="product__name">{product.name}</h3>
        <p className="product__desc">{product.description}</p>
        <div className="product__footer">
          <strong className="product__price">{formatPrice(product.price)}</strong>
          <button className="btn btn--primary" disabled={outOfStock} onClick={() => onAdd(product._id)}>
            <ShoppingCart size={16} />
            {outOfStock ? 'Indisponible' : 'Ajouter au panier'}
          </button>
        </div>
      </div>
    </article>
  );
}
