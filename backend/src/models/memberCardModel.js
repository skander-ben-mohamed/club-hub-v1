const mongoose = require('mongoose');

const memberCardSchema = new mongoose.Schema({
  // Relation 1↔1 : une carte par utilisateur (unique: true)
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  cardNumber: { type: String, required: true, unique: true },
  joinDate: { type: Date, default: Date.now },
});

module.exports = mongoose.model('MemberCard', memberCardSchema);
