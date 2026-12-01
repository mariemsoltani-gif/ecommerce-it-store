import { Link, NavLink } from 'react-router-dom';
import { Cpu, LogOut, ShoppingCart, User as UserIcon } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

/** Barre de navigation collante : logo, liens, compte et panier avec pastille de quantité. */
export default function Navbar() {
  const { cart } = useCart();
  const { user, logout } = useAuth();
  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="brand" aria-label="Octet, accueil">
          <span className="brand__mark"><Cpu size={20} /></span>
          Octet
        </Link>
        <nav className="navbar__links" aria-label="Navigation principale">
          <NavLink to="/" end>Catalogue</NavLink>
          {user && <NavLink to="/commandes">Mes commandes</NavLink>}
        </nav>
        <div className="navbar__actions">
          {user ? (
            <>
              <span className="navbar__user"><UserIcon size={16} /> {user.name}</span>
              <button className="btn btn--ghost btn--icon" onClick={logout} aria-label="Se déconnecter"><LogOut size={18} /></button>
            </>
          ) : (
            <Link to="/connexion" className="btn btn--ghost">Se connecter</Link>
          )}
          <Link to="/panier" className="btn btn--primary cart-btn" aria-label={`Panier, ${cart.count} article(s)`}>
            <ShoppingCart size={18} />
            <span>Panier</span>
            {cart.count > 0 && <span className="badge">{cart.count}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
