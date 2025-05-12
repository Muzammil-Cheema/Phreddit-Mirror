const express = require('express');
const router = express.Router();
const Community = require('../models/communities');

// GET /communities - Get all communities
router.get('/', async (req, res) => {
    try {
        const communities = await Community.find().lean();
        res.json(communities);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /communities/:id - Get a single community by its ID
router.get('/:id', async (req, res) => {
    try {
        const community = await Community.findById(req.params.id);
        if (!community) return res.status(404).json({ error: 'Community not found' });
        res.json(community);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /communities - Create a new community
router.post('/', async (req, res) => {
    try {
        const newCommunity = new Community(req.body);
        const savedCommunity = await newCommunity.save();
        res.status(201).json(savedCommunity);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Bulk PUT: Updates all communities. 
router.put('/', async (req, res) => {
    const all = req.body; // expect an array of fully populated community objects
    try {
      await Promise.all(all.map(c =>
        Community.findByIdAndUpdate(c._id, c)
      ));
      return res.json({ success: true });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  });

// PUT /communities/:id - Update a community by its ID
router.put('/:id', async (req, res) => {
    try {
        const updatedCommunity = await Community.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedCommunity) return res.status(404).json({ error: 'Community not found' });
        res.json(updatedCommunity);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// DELETE /communities/:id - Delete a community by its ID
router.delete('/:id', async (req, res) => {
    try {
        const deletedCommunity = await Community.findByIdAndDelete(req.params.id);
        if (!deletedCommunity) return res.status(404).json({ error: 'Community not found' });
        res.json({ message: 'Community deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
