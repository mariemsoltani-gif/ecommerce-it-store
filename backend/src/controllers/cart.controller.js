const Cart = require('../models/Cart');
const Product = require('../models/Product');

const TTL_MS = (Cart.CART_TTL_DAYS || 7) * 864e5;

/** Transforme un panier Mongoose peuplé en objet simple pour le frontend. */
function format(cart) {
  const items = (cart?.items || [])
    .filter((i) => i.product) // ignore les produits supprimés du catalogue
    .map((i) => ({
      product: i.product,
      quantity: i.quantity,
      subtotal: Math.round(i.product.price * i.quantity * 100) / 100,
    }));
  return {
    items,
    total: Math.round(items.reduce((s, i) => s + i.subtotal, 0) * 100) / 100,
    count: items.reduce((s, i) => s + i.quantity, 0),
  };
}

async function loadPopulated(cartId) {
  return Cart.findOne({ cartId }).populate('items.product');
}

/** GET /api/cart */
exports.getCart = async (req, res, next) => {
  try { res.json(format(await loadPopulated(req.cartId))); } catch (e) { next(e); }
};

/** POST /api/cart/items  { productId, quantity } : ajoute (ou cumule) un article. */
exports.addItem = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const quantity = Number(req.body.quantity ?? 1);
    if (!productId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'productId et quantité (entier ≥ 1) requis' });
    }
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Produit introuvable' });

    let cart = await Cart.findOne({ cartId: req.cartId });
    if (!cart) cart = new Cart({ cartId: req.cartId, items: [] });

    const existing = cart.items.find((i) => String(i.product) === String(productId));
    const newQty = (existing?.quantity || 0) + quantity;
    if (newQty > product.stock) {
      return res.status(400).json({ message: `Stock insuffisant (${product.stock} disponible(s))` });
    }
    if (existing) existing.quantity = newQty;
    else cart.items.push({ product: productId, quantity });

    cart.expiresAt = new Date(Date.now() + TTL_MS); // prolonge la durée de vie du panier
    await cart.save();
    res.status(201).json(format(await loadPopulated(req.cartId)));
  } catch (e) { next(e); }
};

/** PUT /api/cart/items/:productId  { quantity } : modifie la quantité. */
exports.updateItem = async (req, res, next) => {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'Quantité invalide (entier ≥ 1)' });
    }
    const cart = await Cart.findOne({ cartId: req.cartId });
    const item = cart?.items.find((i) => String(i.product) === req.params.productId);
    if (!item) return res.status(404).json({ message: 'Article absent du panier' });

    const product = await Product.findById(req.params.productId);
    if (!product || quantity > product.stock) {
      return res.status(400).json({ message: `Stock insuffisant (${product?.stock ?? 0} disponible(s))` });
    }
    item.quantity = quantity;
    await cart.save();
    res.json(format(await loadPopulated(req.cartId)));
  } catch (e) { next(e); }
};

/** DELETE /api/cart/items/:productId */
exports.removeItem = async (req, res, next) => {
  try {
    await Cart.updateOne({ cartId: req.cartId }, { $pull: { items: { product: req.params.productId } } });
    res.json(format(await loadPopulated(req.cartId)));
  } catch (e) { next(e); }
};

/** DELETE /api/cart : vide le panier. */
exports.clear = async (req, res, next) => {
  try {
    await Cart.deleteOne({ cartId: req.cartId });
    res.json(format(null));
  } catch (e) { next(e); }
};
