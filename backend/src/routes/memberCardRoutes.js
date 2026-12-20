const express = require('express');
const { getMyCard, getAllCards } = require('../controllers/memberCardController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/me', protect, getMyCard);
router.get('/', protect, adminOnly, getAllCards);

module.exports = router;
