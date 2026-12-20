const Event = require('../models/eventModel');
const Workshop = require('../models/workshopModel');
const Review = require('../models/reviewModel');
const sendError = require('../utils/sendError');

// Format public : on remplace la liste des participants par leur nombre
const toPublic = (event) => {
  const data = event.toObject();
  data.participantsCount = data.participants.length;
  delete data.participants;
  return data;
};

// Champs qu'un admin a le droit de modifier (createdBy et participants sont exclus)
const pickEditableFields = (body) => {
  const fields = {};
  ['title', 'description', 'date', 'location', 'category', 'capacity'].forEach((key) => {
    if (body[key] !== undefined) fields[key] = body[key];
  });
  return fields;
};

// GET /api/events?category=hackathon : public
const getEvents = async (req, res) => {
  try {
    const filter = req.query.category ? { category: req.query.category } : {};
    const events = await Event.find(filter).sort({ date: 1 }).populate('createdBy', 'name');
    res.status(200).json(events.map(toPublic));
  } catch (error) {
    sendError(res, error);
  }
};

// GET /api/events/:id : public
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name');
    if (!event) {
      return res.status(404).json({ message: 'Événement introuvable' });
    }
    res.status(200).json(toPublic(event));
  } catch (error) {
    sendError(res, error);
  }
};

// POST /api/events : admin
const createEvent = async (req, res) => {
  try {
    // createdBy vient du token (req.user), jamais du corps de la requête
    const event = await Event.create({ ...pickEditableFields(req.body), createdBy: req.user._id });
    res.status(201).json(toPublic(event));
  } catch (error) {
    sendError(res, error);
  }
};

// PUT /api/events/:id : admin
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, pickEditableFields(req.body), {
      returnDocument: 'after',
      runValidators: true, // sans cela, les règles du schéma (min, enum) ne sont pas appliquées
    });
    if (!event) {
      return res.status(404).json({ message: 'Événement introuvable' });
    }
    res.status(200).json(toPublic(event));
  } catch (error) {
    sendError(res, error);
  }
};

// DELETE /api/events/:id : admin
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Événement introuvable' });
    }
    // Suppression en cascade : ateliers et avis de cet événement n'ont plus de parent
    await Workshop.deleteMany({ event: event._id });
    await Review.deleteMany({ event: event._id });
    res.status(200).json({ message: 'Événement supprimé' });
  } catch (error) {
    sendError(res, error);
  }
};

// Deux ObjectId identiques ne sont pas égaux avec === : on compare avec equals()
const isRegistered = (event, userId) => event.participants.some((id) => id.equals(userId));

// POST /api/events/:id/register : membre connecté
const registerToEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Événement introuvable' });
    }
    if (isRegistered(event, req.user._id)) {
      return res.status(409).json({ message: 'Vous êtes déjà inscrit' });
    }
    if (event.participants.length >= event.capacity) {
      return res.status(400).json({ message: 'Événement complet' });
    }

    event.participants.push(req.user._id); // l'utilisateur vient de req.user, pas du corps
    await event.save();
    res.status(200).json({ message: 'Inscription confirmée', participantsCount: event.participants.length });
  } catch (error) {
    sendError(res, error);
  }
};

// DELETE /api/events/:id/register : membre connecté
const unregisterFromEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Événement introuvable' });
    }
    if (!isRegistered(event, req.user._id)) {
      return res.status(400).json({ message: "Vous n'êtes pas inscrit" });
    }

    event.participants = event.participants.filter((id) => !id.equals(req.user._id));
    await event.save();
    res.status(200).json({ message: 'Désinscription effectuée', participantsCount: event.participants.length });
  } catch (error) {
    sendError(res, error);
  }
};

// GET /api/events/my-events : membre connecté
const getMyEvents = async (req, res) => {
  try {
    // MongoDB cherche l'id dans le tableau participants
    const events = await Event.find({ participants: req.user._id }).sort({ date: 1 });
    res.status(200).json(events.map(toPublic));
  } catch (error) {
    sendError(res, error);
  }
};

// GET /api/events/:id/participants : admin
const getParticipants = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('participants', 'name email');
    if (!event) {
      return res.status(404).json({ message: 'Événement introuvable' });
    }
    res.status(200).json(event.participants);
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerToEvent,
  unregisterFromEvent,
  getMyEvents,
  getParticipants,
};
