const express = require('express');
const Transfer = require('../models/Transfer');
const Asset = require('../models/Asset');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const transfers = await Transfer.find().populate('assetId').sort({ createdAt: -1 });
    res.json(transfers);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', protect, authorize('Admin', 'Logistics Officer', 'Base Commander'), async (req, res) => {
  const { assetId, fromBase, toBase, quantity, date } = req.body;
  try {
    const qty = Number(quantity);
    const sourceAsset = await Asset.findById(assetId);
    
    if (!sourceAsset) return res.status(404).json({ message: 'Asset not found' });
    if (sourceAsset.quantity < qty) return res.status(400).json({ message: 'Insufficient quantity in source base' });

    // Decrease from source
    sourceAsset.quantity -= qty;
    await sourceAsset.save();

    // Find or create in destination base
    let destAsset = await Asset.findOne({ assetName: sourceAsset.assetName, base: toBase });
    if (destAsset) {
      destAsset.quantity += qty;
      await destAsset.save();
    } else {
      await Asset.create({
        assetName: sourceAsset.assetName,
        type: sourceAsset.type,
        quantity: qty,
        base: toBase,
        status: sourceAsset.status
      });
    }

    const transfer = await Transfer.create({ assetId, fromBase, toBase, quantity: qty, date });
    res.status(201).json(transfer);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
