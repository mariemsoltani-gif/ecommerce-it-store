import { CheckCircle2, XCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';

/** Notification éphémère (succès / erreur) alimentée par le CartContext. */
export default function Toast() {
  const { toast } = useCart();
  if (!toast) return null;
  const Icon = toast.type === 'success' ? CheckCircle2 : XCircle;
  return (
    <div className={`toast toast--${toast.type}`} role="status" aria-live="polite">
      <Icon size={18} /> {toast.text}
    </div>
  );
}
