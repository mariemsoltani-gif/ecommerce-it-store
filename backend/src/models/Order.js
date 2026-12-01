const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // optionnel (achat invité possible)
    email: { type: String, required: true, lowercase: true, trim: true },
    // Copie figée des produits au moment de la commande (le prix catalogue peut changer ensuite)
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        price: Number,
        quantity: Number,
        _id: false,
      },
    ],
    totalAmount: { type: Number, required: true, min: 0 }, // en euros
    stripePaymentIntentId: { type: String, index: true },
    status: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    paidAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
