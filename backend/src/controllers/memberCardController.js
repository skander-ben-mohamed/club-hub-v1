const MemberCard = require('../models/memberCardModel');

// GET /api/member-cards/me : carte du membre connecté
const getMyCard = async (req, res) => {
  try {
    // populate remplace l'id de user par ses champs name et email (jamais le mot de passe)
    const card = await MemberCard.findOne({ user: req.user._id }).populate('user', 'name email');

    if (!card) {
      return res.status(404).json({ message: 'Aucune carte trouvée' });
    }
    res.status(200).json(card);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/member-cards : admin seulement
const getAllCards = async (req, res) => {
  try {
    const cards = await MemberCard.find().populate('user', 'name email').sort({ joinDate: -1 });
    res.status(200).json(cards);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMyCard, getAllCards };
