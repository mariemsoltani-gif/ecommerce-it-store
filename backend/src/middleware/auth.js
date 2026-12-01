const jwt = require('jsonwebtoken');

function readToken(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
}

/** Route protégée : 401 si le JWT est absent ou invalide. */
exports.protect = (req, res, next) => {
  try {
    const token = readToken(req);
    if (!token) return res.status(401).json({ message: 'Authentification requise' });
    req.user = { id: jwt.verify(token, process.env.JWT_SECRET).id };
    next();
  } catch {
    res.status(401).json({ message: 'Session invalide ou expirée' });
  }
};

/** Authentification facultative : renseigne req.user si un JWT valide est fourni. */
exports.optionalAuth = (req, res, next) => {
  try {
    const token = readToken(req);
    if (token) req.user = { id: jwt.verify(token, process.env.JWT_SECRET).id };
  } catch { /* token invalide: on continue en invité */ }
  next();
};
