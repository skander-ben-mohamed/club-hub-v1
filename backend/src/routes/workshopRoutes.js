const express = require('express');
const {
  getWorkshopsByEvent,
  createWorkshop,
  updateWorkshop,
  deleteWorkshop,
} = require('../controllers/workshopController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/event/:eventId', getWorkshopsByEvent);
router.post('/', protect, adminOnly, createWorkshop);
router.put('/:id', protect, adminOnly, updateWorkshop);
router.delete('/:id', protect, adminOnly, deleteWorkshop);

module.exports = router;
