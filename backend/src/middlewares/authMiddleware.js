const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// protect : vérifie le token "Authorization: Bearer <token>" et charge l'utilisateur dans req.user
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Non autorisé : token manquant' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // On recharge l'utilisateur depuis la base, sans son mot de passe
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Non autorisé : utilisateur introuvable' });
    }

    req.user = user;
    next(); // passe au middleware ou au contrôleur suivant
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Session expirée, reconnectez-vous' });
    }
    res.status(401).json({ message: 'Non autorisé : token invalide' });
  }
};

// adminOnly : s'utilise APRÈS protect, car il lit req.user
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Accès réservé aux administrateurs' });
  }
  next();
};

module.exports = { protect, adminOnly };
