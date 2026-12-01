const Product = require('../models/Product');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** GET /api/products?category=&q= : liste du catalogue (filtrable). */
exports.list = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.q) filter.name = new RegExp(escapeRegex(String(req.query.q)), 'i');
    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    res.json(products);
  } catch (e) { next(e); }
};

/** GET /api/products/:id */
exports.getOne = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) return res.status(404).json({ message: 'Produit introuvable' });
    res.json(product);
  } catch (e) { next(e); }
};
