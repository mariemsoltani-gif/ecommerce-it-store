const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const routes = require('./routes');
const { handleWebhook } = require('./controllers/payment.controller');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// ⚠️ Le webhook Stripe doit recevoir le corps BRUT : on le déclare AVANT express.json()
app.post('/api/payment/webhook', express.raw({ type: 'application/json' }), handleWebhook);

app.use(express.json());
app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
