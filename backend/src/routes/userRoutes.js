const express = require('express');
const { register, login, getProfile, getUsers } = require('../controllers/userController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.get('/', protect, adminOnly, getUsers);

module.exports = router;
