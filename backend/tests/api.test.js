/**
 * Tests d'intégration de l'API (Supertest).
 * Les modèles Mongoose et Stripe sont MOCKÉS : aucun accès réseau ni base de données requis.
 */
process.env.JWT_SECRET = 'test-secret';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test';

jest.mock('../src/models/Product', () => ({ find: jest.fn(), findById: jest.fn(), updateOne: jest.fn() }));
jest.mock('../src/models/Cart', () => ({ findOne: jest.fn(), deleteOne: jest.fn(), updateOne: jest.fn(), CART_TTL_DAYS: 7 }));
jest.mock('../src/models/Order', () => ({ create: jest.fn(), findById: jest.fn(), findOneAndUpdate: jest.fn(), updateOne: jest.fn() }));
jest.mock('../src/services/stripe', () => ({ getStripe: jest.fn() }));

const request = require('supertest');
const app = require('../src/app');
const Product = require('../src/models/Product');
const Cart = require('../src/models/Cart');
const Order = require('../src/models/Order');
const { getStripe } = require('../src/services/stripe');

const CART_ID = 'cart-test-1234';

describe('API de base', () => {
  it('GET /api/health répond ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('retourne 404 sur une route inconnue', async () => {
    expect((await request(app).get('/api/nope')).status).toBe(404);
  });
});

describe('Produits', () => {
  it('GET /api/products retourne la liste', async () => {
    Product.find.mockReturnValue({ sort: () => ({ lean: () => Promise.resolve([{ name: 'Clavier', price: 49 }]) }) });
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].name).toBe('Clavier');
  });
});

describe('Panier', () => {
  it('refuse une requête sans x-cart-id', async () => {
    expect((await request(app).get('/api/cart')).status).toBe(400);
  });

  it('refuse une quantité invalide', async () => {
    const res = await request(app).post('/api/cart/items').set('x-cart-id', CART_ID).send({ productId: 'abc', quantity: 0 });
    expect(res.status).toBe(400);
  });
});

describe('Paiement Stripe', () => {
  it('refuse un email invalide', async () => {
    const res = await request(app).post('/api/payment/create-intent').set('x-cart-id', CART_ID).send({ email: 'pas-un-email' });
    expect(res.status).toBe(400);
  });

  it('crée une commande pending et un PaymentIntent avec le bon montant', async () => {
    const create = jest.fn().mockResolvedValue({ id: 'pi_1', client_secret: 'secret_1' });
    getStripe.mockReturnValue({ paymentIntents: { create } });
    Cart.findOne.mockReturnValue({
      populate: jest.fn().mockResolvedValue({ items: [{ product: { _id: 'p1', name: 'Clavier', price: 49.9, stock: 5 }, quantity: 2 }] }),
    });
    const order = { _id: 'order1', save: jest.fn() };
    Order.create.mockResolvedValue(order);

    const res = await request(app).post('/api/payment/create-intent').set('x-cart-id', CART_ID).send({ email: 'client@test.fr' });

    expect(res.status).toBe(201);
    expect(res.body.clientSecret).toBe('secret_1');
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ amount: 9980, currency: 'eur' }));
    expect(order.save).toHaveBeenCalled();
  });

  it('rejette un webhook à la signature invalide', async () => {
    getStripe.mockReturnValue({ webhooks: { constructEvent: () => { throw new Error('bad signature'); } } });
    const res = await request(app).post('/api/payment/webhook').set('Content-Type', 'application/json').set('stripe-signature', 'x').send('{}');
    expect(res.status).toBe(400);
  });

  it('webhook payment_intent.succeeded marque la commande payée', async () => {
    getStripe.mockReturnValue({
      webhooks: { constructEvent: () => ({ type: 'payment_intent.succeeded', data: { object: { metadata: { orderId: 'o1', cartId: CART_ID } } } }) },
    });
    Order.findOneAndUpdate.mockResolvedValue({ items: [{ product: 'p1', quantity: 2 }] });
    Product.updateOne.mockResolvedValue({});
    Cart.deleteOne.mockResolvedValue({});

    const res = await request(app).post('/api/payment/webhook').set('Content-Type', 'application/json').set('stripe-signature', 'ok').send('{}');
    expect(res.status).toBe(200);
    expect(Order.findOneAndUpdate).toHaveBeenCalledWith({ _id: 'o1', status: 'pending' }, expect.objectContaining({ status: 'paid' }), { new: true });
    expect(Product.updateOne).toHaveBeenCalled(); // décrémentation du stock
  });
});
