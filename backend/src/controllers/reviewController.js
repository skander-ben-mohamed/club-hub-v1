const Review = require('../models/reviewModel');
const Event = require('../models/eventModel');
const sendError = require('../utils/sendError');

// GET /api/reviews/event/:eventId : public
const getReviewsByEvent = async (req, res) => {
  try {
    const reviews = await Review.find({ event: req.params.eventId })
      .populate('author', 'name')
      .sort({ createdAt: -1 });

    // Moyenne des notes (null s'il n'y a aucun avis), arrondie à une décimale
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    const average = reviews.length ? Math.round((total / reviews.length) * 10) / 10 : null;

    res.status(200).json({ count: reviews.length, average, reviews });
  } catch (error) {
    sendError(res, error);
  }
};

// GET /api/reviews/my-reviews : membre connecté
const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ author: req.user._id })
      .populate('event', 'title date')
      .sort({ createdAt: -1 });
    res.status(200).json(reviews);
  } catch (error) {
    sendError(res, error);
  }
};

// POST /api/reviews : membre inscrit à l'événement
const createReview = async (req, res) => {
  try {
    const { event, rating, comment } = req.body;

    const parentEvent = await Event.findById(event);
    if (!parentEvent) {
      return res.status(404).json({ message: 'Événement introuvable' });
    }

    const isParticipant = parentEvent.participants.some((id) => id.equals(req.user._id));
    if (!isParticipant) {
      return res.status(403).json({ message: 'Seuls les participants peuvent laisser un avis' });
    }

    const existingReview = await Review.findOne({ event, author: req.user._id });
    if (existingReview) {
      return res.status(409).json({ message: 'Vous avez déjà laissé un avis' });
    }

    // author vient du token, jamais du corps de la requête
    const review = await Review.create({ event, author: req.user._id, rating, comment });
    res.status(201).json(review);
  } catch (error) {
    sendError(res, error);
  }
};

// PUT /api/reviews/:id : auteur seulement
const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Avis introuvable' });
    }
    if (!review.author.equals(req.user._id)) {
      return res.status(403).json({ message: 'Vous ne pouvez modifier que vos avis' });
    }

    if (req.body.rating !== undefined) review.rating = req.body.rating;
    if (req.body.comment !== undefined) review.comment = req.body.comment;
    await review.save(); // save() applique les validateurs du schéma
    res.status(200).json(review);
  } catch (error) {
    sendError(res, error);
  }
};

// DELETE /api/reviews/:id : auteur ou admin
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Avis introuvable' });
    }
    if (!review.author.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Suppression non autorisée' });
    }

    await review.deleteOne();
    res.status(200).json({ message: 'Avis supprimé' });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getReviewsByEvent, getMyReviews, createReview, updateReview, deleteReview };
