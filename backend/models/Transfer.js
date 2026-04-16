const mongoose = require('mongoose');

const transferSchema = new mongoose.Schema({
  assetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset', required: true },
  fromBase: { type: String, required: true },
  toBase: { type: String, required: true },
  quantity: { type: Number, required: true },
  date: { type: Date, default: Date.now, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Transfer', transferSchema);
