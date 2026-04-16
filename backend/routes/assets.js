const express = require('express');
const Asset = require('../models/Asset');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all assets
router.get('/', protect, async (req, res) => {
  try {
    const filters = {};
    if (req.query.base) filters.base = req.query.base;
    if (req.query.type) filters.type = req.query.type;
    
    const assets = await Asset.find(filters).sort({ createdAt: -1 });
    res.json(assets);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create new asset catalog entry
router.post('/', protect, authorize('Admin', 'Logistics Officer'), async (req, res) => {
  try {
    const { assetName, type, quantity, base, status } = req.body;
    const asset = await Asset.create({ assetName, type, quantity, base, status });
    res.status(201).json(asset);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update asset
router.put('/:id', protect, authorize('Admin', 'Logistics Officer', 'Base Commander'), async (req, res) => {
  try {
    const asset = await Asset.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    res.json(asset);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete asset
router.delete('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const asset = await Asset.findByIdAndDelete(req.params.id);
    if (!asset) return res.status(404).json({ message: 'Asset not found' });
    res.json({ message: 'Asset deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
