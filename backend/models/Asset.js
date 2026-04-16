const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema({
  assetName: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['vehicle', 'weapon', 'ammo'],
    required: true 
  },
  quantity: { type: Number, required: true, default: 0 },
  base: { type: String, required: true },
  status: { type: String, default: 'active' } // e.g., active, depleted, maintenance
}, { timestamps: true });

module.exports = mongoose.model('Asset', assetSchema);
