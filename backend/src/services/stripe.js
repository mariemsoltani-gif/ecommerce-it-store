const Stripe = require('stripe');

let client;
/** Instance Stripe créée à la demande (facilite le mock dans les tests). */
function getStripe() {
  if (!client) client = new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
}

module.exports = { getStripe };
