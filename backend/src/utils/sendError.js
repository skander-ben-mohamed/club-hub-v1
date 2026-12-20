// Transforme une erreur interceptée dans un contrôleur en réponse HTTP
const sendError = (res, error) => {
  // CastError : identifiant ou date invalide. ValidationError : champ requis manquant, valeur hors enum...
  if (error.name === 'CastError' || error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }
  // 11000 : violation d'un index unique (doublon)
  if (error.code === 11000) {
    return res.status(409).json({ message: 'Cette ressource existe déjà' });
  }
  res.status(500).json({ message: error.message });
};

module.exports = sendError;
