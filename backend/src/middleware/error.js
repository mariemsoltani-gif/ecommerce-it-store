/** 404 pour les routes inconnues. */
exports.notFound = (req, res) => res.status(404).json({ message: `Route introuvable : ${req.originalUrl}` });

/** Gestion centralisée des erreurs : transforme les erreurs Mongoose en réponses HTTP claires. */
// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Erreur serveur';
  if (err.name === 'CastError') { status = 400; message = 'Identifiant invalide'; }
  if (err.name === 'ValidationError') { status = 400; message = Object.values(err.errors).map((e) => e.message).join(', '); }
  if (err.code === 11000) { status = 409; message = 'Cette valeur existe déjà'; }
  if (status === 500) console.error(err);
  res.status(status).json({ message });
};
