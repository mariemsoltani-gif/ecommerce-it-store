import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { categoryStyle } from '../components/ProductCard';
import { formatPrice } from '../utils/format';

/** Page panier : modification des quantités, suppression et récapitulatif. */
export default function CartPage() {
  const { cart, updateQuantity, removeItem } = useCart();

  if (cart.items.length === 0) {
    return (
      <section className="container section">
        <div className="empty">
          <ShoppingBag size={48} strokeWidth={1.4} />
          <h2>Votre panier est vide</h2>
          <p>Ajoutez des produits depuis le catalogue pour commencer.</p>
          <Link to="/" className="btn btn--primary">Voir le catalogue</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container section">
      <h1 className="page-title">Mon panier</h1>
      <div className="layout-2col">
        <div className="card list">
          {cart.items.map(({ product, quantity, subtotal }) => {
            const { icon: Icon, tone } = categoryStyle(product.category);
            return (
              <div className="line" key={product._id}>
                <div className={`line__thumb ${tone}`}><Icon size={28} strokeWidth={1.5} /></div>
                <div className="line__info">
                  <strong>{product.name}</strong>
                  <span className="muted">{formatPrice(product.price)} l'unité</span>
                </div>
                <div className="qty" role="group" aria-label={`Quantité de ${product.name}`}>
                  <button onClick={() => updateQuantity(product._id, quantity - 1)} disabled={quantity <= 1} aria-label="Diminuer"><Minus size={14} /></button>
                  <span>{quantity}</span>
                  <button onClick={() => updateQuantity(product._id, quantity + 1)} disabled={quantity >= product.stock} aria-label="Augmenter"><Plus size={14} /></button>
                </div>
                <strong className="line__total">{formatPrice(subtotal)}</strong>
                <button className="btn btn--ghost btn--icon" onClick={() => removeItem(product._id)} aria-label={`Retirer ${product.name}`}><Trash2 size={18} /></button>
              </div>
            );
          })}
        </div>

        <aside className="card summary">
          <h2>Récapitulatif</h2>
          <div className="summary__row"><span>Articles</span><span>{cart.count}</span></div>
          <div className="summary__row"><span>Livraison</span><span>Offerte</span></div>
          <div className="summary__row summary__total"><span>Total</span><span>{formatPrice(cart.total)}</span></div>
          <Link to="/paiement" className="btn btn--primary btn--block">Passer au paiement</Link>
        </aside>
      </div>
    </section>
  );
}
