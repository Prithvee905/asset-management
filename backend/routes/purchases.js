const express = require('express');
const Purchase = require('../models/Purchase');
const Asset = require('../models/Asset');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const purchases = await Purchase.find().populate('assetId').sort({ createdAt: -1 });
    res.json(purchases);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', protect, authorize('Admin', 'Logistics Officer'), async (req, res) => {
  const { assetId, quantity, base, date } = req.body;
  try {
    const asset = await Asset.findById(assetId);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });

    const purchase = await Purchase.create({ assetId, quantity, base, date });
    
    // Update asset inventory
    asset.quantity += Number(quantity);
    await asset.save();

    res.status(201).json(purchase);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
