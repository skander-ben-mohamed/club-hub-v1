const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const MemberCard = require('../models/memberCardModel');
const Event = require('../models/eventModel');
const Review = require('../models/reviewModel');
const sendError = require('../utils/sendError');

// POST /api/users/register : public
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email et password sont obligatoires' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'Cet email est déjà utilisé' });
    }

    // Hachage : on stocke le hash, jamais le mot de passe en clair
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Le rôle n'est pas lu dans req.body : un client ne peut pas se déclarer admin
    const user = await User.create({ name, email, password: hashedPassword });

    // Chaque nouveau membre reçoit sa carte (numéro construit avec la fin de son _id)
    await MemberCard.create({
      user: user._id,
      cardNumber: `CH-${user._id.toString().slice(-6).toUpperCase()}`,
    });

    res.status(201).json({
      message: 'Inscription réussie',
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};

// POST /api/users/login : public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'email et password sont obligatoires' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    const isMatch = user && (await bcrypt.compare(password, user.password));

    // Même message dans les deux cas : on ne révèle pas si l'email existe
    if (!isMatch) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });

    res.status(200).json({
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/users/profile : membre connecté
const getProfile = async (req, res) => {
  // req.user a été rempli par le middleware protect (sans mot de passe)
  res.status(200).json({ user: req.user });
};

// GET /api/users : admin seulement
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/users/profile : membre connecté (seul le nom est modifiable)
const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'name est obligatoire' });
    }

    // L'id vient du token : on ne peut modifier que son propre profil
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name },
      { returnDocument: 'after', runValidators: true }
    ).select('-password');

    res.status(200).json({ user });
  } catch (error) {
    sendError(res, error);
  }
};

// DELETE /api/users/:id : admin seulement
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Impossible de supprimer un administrateur' });
    }

    // Nettoyage des données liées avant de supprimer l'utilisateur
    await MemberCard.deleteOne({ user: user._id });
    await Review.deleteMany({ author: user._id });
    await Event.updateMany({ participants: user._id }, { $pull: { participants: user._id } });
    await user.deleteOne();

    res.status(200).json({ message: 'Utilisateur supprimé' });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = { register, login, getProfile, updateProfile, getUsers, deleteUser };
