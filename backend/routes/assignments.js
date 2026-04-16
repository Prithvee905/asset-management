const express = require('express');
const Assignment = require('../models/Assignment');
const Asset = require('../models/Asset');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const assignments = await Assignment.find().populate('assetId').sort({ createdAt: -1 });
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.post('/', protect, authorize('Admin', 'Base Commander'), async (req, res) => {
  const { assetId, assignedTo, quantity, date } = req.body;
  try {
    const qty = Number(quantity);
    const asset = await Asset.findById(assetId);
    
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    if (asset.quantity < qty) return res.status(400).json({ message: 'Insufficient quantity for assignment' });

    // Decrease quantity signifying assignment/deployment
    asset.quantity -= qty;
    await asset.save();

    const assignment = await Assignment.create({ assetId, assignedTo, quantity: qty, date });
    res.status(201).json(assignment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
