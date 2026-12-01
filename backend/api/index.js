const mongoose = require('mongoose');
const app = require('../src/app');

// Connexion MongoDB mise en cache entre les appels (serverless)
let connecting = null;
async function ensureDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!connecting) {
    connecting = mongoose
      .connect(process.env.MONGODB_URI)
      .catch((err) => { connecting = null; throw err; });
  }
  await connecting;
}

module.exports = async (req, res) => {
  try {
    await ensureDB();
  } catch (err) {
    console.error('MongoDB:', err.message);
    return res.status(500).json({ message: 'Connexion base de données impossible' });
  }
  return app(req, res);
};
