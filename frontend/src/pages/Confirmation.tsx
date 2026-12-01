import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { paymentApi } from '../api/client';
import { useCart } from '../context/CartContext';
import type { Order } from '../types';
import { errorMessage, formatPrice } from '../utils/format';

/** Page de confirmation : interroge le serveur pour afficher le vrai statut de la commande. */
export default function Confirmation() {
  const { id } = useParams();
  const { refresh } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    paymentApi.confirm(id).then((o) => { setOrder(o); void refresh(); }).catch((e) => setError(errorMessage(e)));
  }, [id, refresh]);

  if (error) return <section className="container section"><div className="alert alert--error">{error}</div></section>;
  if (!order) return <section className="container section"><div className="card skeleton" style={{ height: 240 }} /></section>;

  const paid = order.status === 'paid';
  const Icon = paid ? CheckCircle2 : order.status === 'failed' ? XCircle : Clock;
  const title = paid ? 'Merci, votre paiement est confirmé' : order.status === 'failed' ? 'Le paiement a échoué' : 'Paiement en cours de validation';

  return (
    <section className="container section">
      <div className="card confirm">
        <Icon size={56} className={`confirm__icon confirm__icon--${order.status}`} />
        <h1>{title}</h1>
        <p className="muted">Commande n° {order._id.slice(-8).toUpperCase()} · un reçu est envoyé à {order.email}</p>
        <div className="confirm__items">
          {order.items.map((i) => (
            <div className="summary__row" key={i.name}><span>{i.quantity} × {i.name}</span><span>{formatPrice(i.price * i.quantity)}</span></div>
          ))}
          <div className="summary__row summary__total"><span>Total payé</span><span>{formatPrice(order.totalAmount)}</span></div>
        </div>
        <Link to="/" className="btn btn--primary">Continuer mes achats</Link>
      </div>
    </section>
  );
}
