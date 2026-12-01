import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { orderApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { Order } from '../types';
import { formatPrice } from '../utils/format';

const LABELS = { paid: 'Payée', pending: 'En attente', failed: 'Échouée' } as const;

/** Suivi des commandes de l'utilisateur connecté (bonus). */
export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => { if (user) orderApi.mine().then(setOrders).catch(() => setOrders([])); }, [user]);

  if (!user) return <Navigate to="/connexion" replace />;

  return (
    <section className="container section">
      <h1 className="page-title">Mes commandes</h1>
      {orders && orders.length === 0 && <div className="empty"><h2>Aucune commande</h2><p>Vos achats apparaîtront ici.</p></div>}
      <div className="stack">
        {orders?.map((o) => (
          <article className="card pad order" key={o._id}>
            <div className="order__head">
              <strong>Commande {o._id.slice(-8).toUpperCase()}</strong>
              <span className={`status status--${o.status}`}>{LABELS[o.status]}</span>
            </div>
            <p className="muted">{new Date(o.createdAt).toLocaleDateString('fr-FR', { dateStyle: 'long' })}</p>
            {o.items.map((i) => <div className="summary__row" key={i.name}><span>{i.quantity} × {i.name}</span><span>{formatPrice(i.price * i.quantity)}</span></div>)}
            <div className="summary__row summary__total"><span>Total</span><span>{formatPrice(o.totalAmount)}</span></div>
          </article>
        ))}
      </div>
    </section>
  );
}
