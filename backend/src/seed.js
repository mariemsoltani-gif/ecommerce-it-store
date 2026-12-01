/** Remplit la base avec un catalogue de démonstration : npm run seed */
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  { name: 'UltraBook Pro 14"', description: 'Portable 14" OLED, Core Ultra 7, 32 Go RAM, SSD 1 To. Autonomie 18 h.', price: 1499, category: 'Ordinateurs', stock: 12 },
  { name: 'Station Dev 16"', description: 'Portable 16" Ryzen 9, 64 Go RAM, GPU dédié pour compilation et conteneurs.', price: 2199, category: 'Ordinateurs', stock: 5 },
  { name: 'Mini PC Cube i5', description: 'Format compact 1,2 L, Core i5, 16 Go RAM, SSD 512 Go. Silencieux.', price: 549, category: 'Ordinateurs', stock: 20 },
  { name: 'Écran 27" 4K IPS', description: 'Dalle IPS 4K, 99 % sRGB, USB-C 90 W, pied réglable en hauteur.', price: 399, category: 'Écrans', stock: 18 },
  { name: 'Écran Gaming 32" 165 Hz', description: 'Dalle incurvée QHD 165 Hz, 1 ms, compatible FreeSync.', price: 449, category: 'Écrans', stock: 3 },
  { name: 'Clavier mécanique TKL', description: 'Switches linéaires, rétroéclairage RGB, structure aluminium.', price: 109, category: 'Périphériques', stock: 40 },
  { name: 'Souris ergonomique sans fil', description: 'Capteur 8 000 dpi, 6 boutons, autonomie 70 jours.', price: 69, category: 'Périphériques', stock: 55 },
  { name: 'Webcam 4K HDR', description: 'Autofocus, double micro à réduction de bruit, cache de confidentialité.', price: 129, category: 'Périphériques', stock: 0 },
  { name: 'Processeur 8 cœurs 5 GHz', description: 'Socket AM5, 8 cœurs / 16 threads, 5 GHz en boost.', price: 289, category: 'Composants', stock: 14 },
  { name: 'Carte graphique 12 Go GDDR6', description: 'Idéale pour le 1440p, ray tracing, 3 ventilateurs.', price: 529, category: 'Composants', stock: 7 },
  { name: 'Mémoire DDR5 32 Go (2x16)', description: 'Kit 6000 MT/s CL30, profil EXPO/XMP.', price: 119, category: 'Composants', stock: 30 },
  { name: 'SSD NVMe 2 To', description: 'PCIe 4.0, lecture 7 000 Mo/s, dissipateur inclus.', price: 159, category: 'Stockage', stock: 25 },
  { name: 'Disque dur externe 5 To', description: 'USB 3.2, boîtier robuste antichoc, sauvegarde automatique.', price: 119, category: 'Stockage', stock: 22 },
  { name: 'Casque sans fil ANC', description: 'Réduction de bruit active, 40 h d\'autonomie, Bluetooth 5.3.', price: 249, category: 'Audio', stock: 16 },
  { name: 'Enceintes 2.1 Studio', description: 'Caisson de basses 60 W, entrées optique et jack.', price: 139, category: 'Audio', stock: 9 },
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`✅ ${products.length} produits insérés`);
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
