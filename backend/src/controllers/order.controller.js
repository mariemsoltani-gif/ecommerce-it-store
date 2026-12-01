const Order = require('../models/Order');

/** GET /api/orders/mine : commandes de l'utilisateur connecté. */
exports.mine = async (req, res, next) => {
  try { res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 }).lean()); } catch (e) { next(e); }
};

/** GET /api/orders/:id : détail d'une commande (page de confirmation / suivi). */
exports.getOne = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).lean();
    if (!order) return res.status(404).json({ message: 'Commande introuvable' });
    res.json(order);
  } catch (e) { next(e); }
};
