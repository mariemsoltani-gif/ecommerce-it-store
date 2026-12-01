import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import Catalog from './pages/Catalog';
import CartPage from './pages/CartPage';
import Checkout from './pages/Checkout';
import Confirmation from './pages/Confirmation';
import Auth from './pages/Auth';
import Orders from './pages/Orders';

/** Routage de l'application : chaque page partage la même barre de navigation et le même pied de page. */
export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/panier" element={<CartPage />} />
          <Route path="/paiement" element={<Checkout />} />
          <Route path="/confirmation/:id" element={<Confirmation />} />
          <Route path="/connexion" element={<Auth />} />
          <Route path="/commandes" element={<Orders />} />
          <Route path="*" element={<div className="container section"><div className="empty"><h2>Page introuvable</h2></div></div>} />
        </Routes>
      </main>
      <Footer />
      <Toast />
    </div>
  );
}
