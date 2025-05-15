const express = require('express');
const router = express.Router();
const LinkFlair = require('../models/linkflairs');

// GET all link flairs
router.get('/', async (req, res) => {
  try {
    const flairs = await LinkFlair.find();
    res.json(flairs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create a new link flair
router.post('/', async (req, res) => {
  try {
    const newFlair = new LinkFlair(req.body);
    await newFlair.save();
    res.status(201).json(newFlair);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE a link flair
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await LinkFlair.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'LinkFlair not found' });
    res.json({ message: 'LinkFlair deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
