const express = require('express');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerToEvent,
  unregisterFromEvent,
  getMyEvents,
  getParticipants,
} = require('../controllers/eventController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', getEvents);
// Route fixe AVANT /:id, sinon Express prendrait "my-events" pour un identifiant
router.get('/my-events', protect, getMyEvents);
router.get('/:id', getEventById);
router.get('/:id/participants', protect, adminOnly, getParticipants);
router.post('/:id/register', protect, registerToEvent);
router.delete('/:id/register', protect, unregisterFromEvent);
router.post('/', protect, adminOnly, createEvent);
router.put('/:id', protect, adminOnly, updateEvent);
router.delete('/:id', protect, adminOnly, deleteEvent);

module.exports = router;
