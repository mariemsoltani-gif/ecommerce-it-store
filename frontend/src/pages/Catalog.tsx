import { useEffect, useMemo, useState } from 'react';
import { PackageSearch, Search } from 'lucide-react';
import { productApi } from '../api/client';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import type { Product } from '../types';
import { errorMessage } from '../utils/format';

const CATEGORIES = ['Toutes', 'Ordinateurs', 'Écrans', 'Périphériques', 'Composants', 'Stockage', 'Audio'];
type Sort = 'new' | 'asc' | 'desc';

/** Page d'accueil : hero + recherche, filtres par catégorie, tri et grille de produits. */
export default function Catalog() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Toutes');
  const [sort, setSort] = useState<Sort>('new');

  useEffect(() => {
    productApi.list().then(setProducts).catch((e) => setError(errorMessage(e))).finally(() => setLoading(false));
  }, []);

  // Filtrage + tri côté client (le catalogue reste petit)
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter(
      (p) => (category === 'Toutes' || p.category === category) && (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
    );
    if (sort === 'asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'desc') list.sort((a, b) => b.price - a.price);
    return list;
  }, [products, query, category, sort]);

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <h1>Du matériel informatique, prêt à livrer.</h1>
          <p>Ordinateurs, écrans, composants et périphériques sélectionnés pour les développeurs, créateurs et équipes.</p>
          <label className="search">
            <Search size={20} />
            <input type="search" placeholder="Rechercher un produit, ex. SSD, clavier, écran…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Rechercher un produit" />
          </label>
        </div>
      </section>

      <section className="container section">
        <div className="toolbar">
          <div className="chips" role="group" aria-label="Filtrer par catégorie">
            {CATEGORIES.map((c) => (
              <button key={c} className={`chip ${c === category ? 'chip--active' : ''}`} onClick={() => setCategory(c)} aria-pressed={c === category}>{c}</button>
            ))}
          </div>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Trier les produits">
            <option value="new">Nouveautés</option>
            <option value="asc">Prix croissant</option>
            <option value="desc">Prix décroissant</option>
          </select>
        </div>

        {error && <div className="alert alert--error">{error}. Vérifiez que l'API est démarrée.</div>}

        {loading ? (
          <div className="grid">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="card skeleton" />)}</div>
        ) : visible.length === 0 && !error ? (
          <div className="empty">
            <PackageSearch size={48} strokeWidth={1.4} />
            <h2>Aucun produit trouvé</h2>
            <p>Essayez un autre mot-clé ou changez de catégorie.</p>
          </div>
        ) : (
          <div className="grid">{visible.map((p) => <ProductCard key={p._id} product={p} onAdd={addToCart} />)}</div>
        )}
      </section>
    </>
  );
}
