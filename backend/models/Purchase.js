const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
  assetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
  quantity: { type: Number, required: true },
  base: { type: String, required: true },
  date: { type: Date, default: Date.now, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Purchase', purchaseSchema);
