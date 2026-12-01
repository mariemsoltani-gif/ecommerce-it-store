/** Exige l'en-tête x-cart-id (identifiant de panier anonyme). */
module.exports = (req, res, next) => {
  const id = req.headers['x-cart-id'];
  if (!id || typeof id !== 'string' || id.length < 8 || id.length > 100) {
    return res.status(400).json({ message: 'En-tête x-cart-id manquant ou invalide' });
  }
  req.cartId = id;
  next();
};
