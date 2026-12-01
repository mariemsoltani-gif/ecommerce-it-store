import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CartPage from '../pages/CartPage';
import { useCart } from '../context/CartContext';

// On remplace le hook par un mock : le test ne dépend pas de l'API
vi.mock('../context/CartContext', () => ({ useCart: vi.fn() }));

const base = { toast: null, addToCart: vi.fn(), updateQuantity: vi.fn(), removeItem: vi.fn(), refresh: vi.fn() };
const mockedUseCart = vi.mocked(useCart);

describe('CartPage', () => {
  it('affiche un état vide', () => {
    mockedUseCart.mockReturnValue({ ...base, cart: { items: [], total: 0, count: 0 } });
    render(<MemoryRouter><CartPage /></MemoryRouter>);
    expect(screen.getByText(/votre panier est vide/i)).toBeInTheDocument();
  });

  it('affiche les articles et le lien de paiement', () => {
    const product = { _id: 'p1', name: 'SSD NVMe 2 To', description: '', price: 159, category: 'Stockage', stock: 5 };
    mockedUseCart.mockReturnValue({ ...base, cart: { items: [{ product, quantity: 2, subtotal: 318 }], total: 318, count: 2 } });
    render(<MemoryRouter><CartPage /></MemoryRouter>);
    expect(screen.getByText('SSD NVMe 2 To')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /passer au paiement/i })).toBeInTheDocument();
  });
});
