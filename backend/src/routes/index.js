const router = require('express').Router();
const product = require('../controllers/product.controller');
const cart = require('../controllers/cart.controller');
const auth = require('../controllers/auth.controller');
const payment = require('../controllers/payment.controller');
const order = require('../controllers/order.controller');
const cartId = require('../middleware/cartId');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/health', (req, res) => res.json({ status: 'ok' }));

// Produits
router.get('/products', product.list);
router.get('/products/:id', product.getOne);

// Panier (identifié par x-cart-id)
router.get('/cart', cartId, cart.getCart);
router.post('/cart/items', cartId, cart.addItem);
router.put('/cart/items/:productId', cartId, cart.updateItem);
router.delete('/cart/items/:productId', cartId, cart.removeItem);
router.delete('/cart', cartId, cart.clear);

// Authentification
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);

// Paiement (le webhook est déclaré dans app.js car il exige le corps brut)
router.post('/payment/create-intent', cartId, optionalAuth, payment.createIntent);
router.post('/payment/confirm/:orderId', payment.confirm);

// Commandes
router.get('/orders/mine', protect, order.mine);
router.get('/orders/:id', order.getOne);

module.exports = router;
