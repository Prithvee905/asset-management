const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  assetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
  assignedTo: { type: String, required: true },
  quantity: { type: Number, required: true },
  date: { type: Date, default: Date.now, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Assignment', assignmentSchema);
