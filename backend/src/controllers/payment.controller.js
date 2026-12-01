const Cart = require('../models/Cart');
const Order = require('../models/Order');
const { getStripe } = require('../services/stripe');
const { markOrderPaid } = require('../services/order.service');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/payment/create-intent  { email }
 * 1) relit le panier en base 2) recalcule le total CÔTÉ SERVEUR (on ne fait jamais confiance au client)
 * 3) crée une commande "pending" 4) crée le PaymentIntent Stripe et renvoie son client_secret.
 */
exports.createIntent = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim();
    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'Adresse email invalide' });

    const cart = await Cart.findOne({ cartId: req.cartId }).populate('items.product');
    const lines = (cart?.items || []).filter((i) => i.product);
    if (lines.length === 0) return res.status(400).json({ message: 'Le panier est vide' });

    for (const l of lines) {
      if (l.quantity > l.product.stock) {
        return res.status(400).json({ message: `Stock insuffisant pour « ${l.product.name} »` });
      }
    }

    const total = lines.reduce((s, l) => s + l.product.price * l.quantity, 0);
    const amount = Math.round(total * 100); // Stripe attend des centimes

    const order = await Order.create({
      user: req.user?.id,
      email,
      items: lines.map((l) => ({ product: l.product._id, name: l.product.name, price: l.product.price, quantity: l.quantity })),
      totalAmount: Math.round(total * 100) / 100,
    });

    const intent = await getStripe().paymentIntents.create({
      amount,
      currency: 'eur',
      automatic_payment_methods: { enabled: true },
      receipt_email: email,
      metadata: { orderId: String(order._id), cartId: req.cartId },
    });

    order.stripePaymentIntentId = intent.id;
    await order.save();

    res.status(201).json({ clientSecret: intent.client_secret, orderId: order._id, amount });
  } catch (e) { next(e); }
};

/**
 * POST /api/payment/webhook (corps BRUT, signature vérifiée)
 * Stripe appelle cette route pour confirmer le paiement de façon fiable.
 */
exports.handleWebhook = async (req, res) => {
  let event;
  try {
    event = getStripe().webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook signature invalide : ${err.message}`);
  }
  try {
    const pi = event.data.object;
    if (event.type === 'payment_intent.succeeded') {
      await markOrderPaid(pi.metadata.orderId, pi.metadata.cartId);
    } else if (event.type === 'payment_intent.payment_failed') {
      await Order.updateOne({ _id: pi.metadata.orderId, status: 'pending' }, { status: 'failed' });
    }
    res.json({ received: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur de traitement du webhook' });
  }
};

/**
 * POST /api/payment/confirm/:orderId
 * Filet de sécurité si le webhook n'est pas configuré en local : interroge Stripe directement.
 */
exports.confirm = async (req, res, next) => {
  try {
    let order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: 'Commande introuvable' });
    if (order.status === 'pending' && order.stripePaymentIntentId) {
      const pi = await getStripe().paymentIntents.retrieve(order.stripePaymentIntentId);
      if (pi.status === 'succeeded') {
        await markOrderPaid(order._id, pi.metadata.cartId);
        order = await Order.findById(order._id);
      }
    }
    res.json(order);
  } catch (e) { next(e); }
};
