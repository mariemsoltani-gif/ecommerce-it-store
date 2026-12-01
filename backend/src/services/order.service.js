const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');

/**
 * Passe une commande en "paid" (idempotent : appelable par le webhook ET par /confirm).
 * Le filtre status:'pending' garantit que le stock n'est décrémenté qu'une seule fois.
 */
async function markOrderPaid(orderId, cartId) {
  const order = await Order.findOneAndUpdate(
    { _id: orderId, status: 'pending' },
    { status: 'paid', paidAt: new Date() },
    { new: true }
  );
  if (!order) return null; // déjà traitée
  for (const item of order.items) {
    // Décrémentation du stock (bonus) : jamais en dessous de zéro
    await Product.updateOne({ _id: item.product, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } });
  }
  if (cartId) await Cart.deleteOne({ cartId });
  return order;
}

module.exports = { markOrderPaid };
