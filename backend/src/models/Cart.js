const mongoose = require('mongoose');

const CART_TTL_DAYS = 7;

const cartSchema = new mongoose.Schema({
  // Identifiant anonyme généré côté navigateur (header x-cart-id)
  cartId: { type: String, required: true, unique: true },
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      quantity: { type: Number, required: true, min: 1 },
      _id: false,
    },
  ],
  // Index TTL : MongoDB supprime automatiquement le panier à la date d'expiration
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + CART_TTL_DAYS * 864e5),
    index: { expireAfterSeconds: 0 },
  },
});

module.exports = mongoose.model('Cart', cartSchema);
module.exports.CART_TTL_DAYS = CART_TTL_DAYS;
