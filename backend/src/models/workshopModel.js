const mongoose = require('mongoose');

const workshopSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    trainer: { type: String, required: true, trim: true },
    startTime: { type: Date, required: true },
    // Relation N→1 : plusieurs ateliers appartiennent à un même événement
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Workshop', workshopSchema);
