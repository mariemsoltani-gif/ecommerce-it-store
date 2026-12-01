const mongoose = require('mongoose');

/** Connexion à MongoDB (Atlas ou local) via la variable MONGODB_URI. */
async function connectDB() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI manquant dans .env');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ MongoDB connecté');
}

module.exports = connectDB;
