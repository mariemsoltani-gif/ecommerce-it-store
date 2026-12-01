const mongoose = require('mongoose');

const CATEGORIES = ['Ordinateurs', 'Écrans', 'Périphériques', 'Composants', 'Stockage', 'Audio'];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Le nom est requis'], trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: [true, 'Le prix est requis'], min: [0, 'Prix invalide'] },
    category: { type: String, enum: CATEGORIES, required: true },
    stock: { type: Number, default: 0, min: 0 },
    image: { type: String, default: '' }, // URL optionnelle, sinon une icône de catégorie est affichée
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
module.exports.CATEGORIES = CATEGORIES;
