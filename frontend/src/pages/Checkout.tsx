import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { Lock } from 'lucide-react';
import { paymentApi } from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { errorMessage, formatPrice } from '../utils/format';

// La clé PUBLIABLE (pk_test_...) est chargée une seule fois, hors du composant
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ?? '');

/** Formulaire de carte Stripe Elements (affiché une fois le PaymentIntent créé). */
function PaymentForm({ orderId }: { orderId: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    setError('');
    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      // return_url utilisée uniquement si le moyen de paiement impose une redirection (ex. 3D Secure)
      confirmParams: { return_url: `${window.location.origin}/confirmation/${orderId}` },
      redirect: 'if_required',
    });
    if (stripeError) {
      setError(stripeError.message ?? 'Le paiement a échoué');
      setBusy(false);
    } else {
      navigate(`/confirmation/${orderId}`); // la page de confirmation vérifie le statut côté serveur
    }
  };

  return (
    <form onSubmit={submit} className="stack">
      <PaymentElement />
      {error && <div className="alert alert--error">{error}</div>}
      <button className="btn btn--primary btn--block" disabled={!stripe || busy}>
        <Lock size={16} /> {busy ? 'Paiement en cours…' : 'Payer maintenant'}
      </button>
      <p className="muted small">Mode test : utilisez la carte 4242 4242 4242 4242, une date future et un CVC quelconque.</p>
    </form>
  );
}

/** Tunnel de paiement : email → création du PaymentIntent → saisie de la carte. */
export default function Checkout() {
  const { cart } = useCart();
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email ?? '');
  const [secret, setSecret] = useState('');
  const [orderId, setOrderId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (cart.items.length === 0 && !secret) {
    return (
      <section className="container section">
        <div className="empty">
          <h2>Rien à payer pour le moment</h2>
          <p>Votre panier est vide.</p>
          <Link to="/" className="btn btn--primary">Retour au catalogue</Link>
        </div>
      </section>
    );
  }

  const start = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await paymentApi.createIntent(email);
      setSecret(res.clientSecret);
      setOrderId(res.orderId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="container section">
      <h1 className="page-title">Paiement</h1>
      <div className="layout-2col">
        <div className="card pad">
          {!secret ? (
            <form onSubmit={start} className="stack">
              <h2>Vos coordonnées</h2>
              <label className="field">
                <span>Adresse email</span>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.fr" />
              </label>
              {error && <div className="alert alert--error">{error}</div>}
              <button className="btn btn--primary btn--block" disabled={busy}>{busy ? 'Préparation…' : 'Continuer vers le paiement'}</button>
            </form>
          ) : (
            <Elements stripe={stripePromise} options={{ clientSecret: secret, appearance: { theme: 'stripe', variables: { colorPrimary: '#2b50ff', fontFamily: 'Inter, sans-serif', borderRadius: '10px' } } }}>
              <h2 className="mb">Informations de paiement</h2>
              <PaymentForm orderId={orderId} />
            </Elements>
          )}
        </div>

        <aside className="card summary">
          <h2>Votre commande</h2>
          {cart.items.map((i) => (
            <div className="summary__row" key={i.product._id}><span>{i.quantity} × {i.product.name}</span><span>{formatPrice(i.subtotal)}</span></div>
          ))}
          <div className="summary__row summary__total"><span>Total</span><span>{formatPrice(cart.total)}</span></div>
        </aside>
      </div>
    </section>
  );
}
