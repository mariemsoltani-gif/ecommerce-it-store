import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProductCard from '../components/ProductCard';
import type { Product } from '../types';

const product: Product = { _id: 'p1', name: 'Clavier TKL', description: 'Mécanique', price: 109, category: 'Périphériques', stock: 10 };

describe('ProductCard', () => {
  it('affiche le nom, le prix et appelle onAdd au clic', async () => {
    const onAdd = vi.fn();
    render(<ProductCard product={product} onAdd={onAdd} />);
    expect(screen.getByText('Clavier TKL')).toBeInTheDocument();
    expect(screen.getByText(/109/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /ajouter au panier/i }));
    expect(onAdd).toHaveBeenCalledWith('p1');
  });

  it('désactive le bouton quand le produit est en rupture', () => {
    render(<ProductCard product={{ ...product, stock: 0 }} onAdd={vi.fn()} />);
    expect(screen.getByRole('button', { name: /indisponible/i })).toBeDisabled();
    expect(screen.getByText(/rupture de stock/i)).toBeInTheDocument();
  });
});
