const Workshop = require('../models/workshopModel');
const Event = require('../models/eventModel');
const sendError = require('../utils/sendError');

// GET /api/workshops/event/:eventId : public
const getWorkshopsByEvent = async (req, res) => {
  try {
    const workshops = await Workshop.find({ event: req.params.eventId }).sort({ startTime: 1 });
    res.status(200).json(workshops);
  } catch (error) {
    sendError(res, error);
  }
};

// POST /api/workshops : admin
const createWorkshop = async (req, res) => {
  try {
    const { title, description, trainer, startTime, event } = req.body;

    // On vérifie que l'événement parent existe avant de créer l'atelier
    const parentEvent = await Event.findById(event);
    if (!parentEvent) {
      return res.status(404).json({ message: 'Événement introuvable' });
    }

    const workshop = await Workshop.create({ title, description, trainer, startTime, event });
    res.status(201).json(workshop);
  } catch (error) {
    sendError(res, error);
  }
};

// PUT /api/workshops/:id : admin
const updateWorkshop = async (req, res) => {
  try {
    // Liste blanche : l'événement parent ne peut pas être changé
    const fields = {};
    ['title', 'description', 'trainer', 'startTime'].forEach((key) => {
      if (req.body[key] !== undefined) fields[key] = req.body[key];
    });

    const workshop = await Workshop.findByIdAndUpdate(req.params.id, fields, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (!workshop) {
      return res.status(404).json({ message: 'Atelier introuvable' });
    }
    res.status(200).json(workshop);
  } catch (error) {
    sendError(res, error);
  }
};

// DELETE /api/workshops/:id : admin
const deleteWorkshop = async (req, res) => {
  try {
    const workshop = await Workshop.findByIdAndDelete(req.params.id);
    if (!workshop) {
      return res.status(404).json({ message: 'Atelier introuvable' });
    }
    res.status(200).json({ message: 'Atelier supprimé' });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { getWorkshopsByEvent, createWorkshop, updateWorkshop, deleteWorkshop };
