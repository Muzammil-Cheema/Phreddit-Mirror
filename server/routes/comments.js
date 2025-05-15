const express = require('express');
const router = express.Router();
const Comment = require('../models/comments');
const { deleteCommentAndReplies } = require("./deletionHelpers");

router.post('/:id/vote', async (req, res) => {
  const { type } = req.body;
  const id       = req.params.id;

  try {
    const c = await Comment.findById(id);
    if (!c) return res.status(404).json({ error: 'Comment not found' });

    if (type === 'upvote') {
      c.voteCount += 1;
    } else if (type === 'downvote') {
      c.voteCount -= 1;
    } else {
      return res.status(400).json({ error: 'Invalid vote type' });
    }

    await c.save();
    return res.json({ voteCount: c.voteCount });
  } catch (err) {
    console.error("Comment‐vote error:", err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET all comments
router.get('/', async (req, res) => {
  try {
    const comments = await Comment.find().populate('createdBy', 'displayName'); 
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET a single comment by ID
router.get('/:id', async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id).populate('createdBy', 'displayName');
    if (!comment) return res.status(404).json({ error: 'Comment not found' });
    res.json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST a new comment
router.post('/', async (req, res) => {
  try {
    const newComment = new Comment(req.body);
    await newComment.save();
    await newComment.populate('createdBy', 'displayName');
    res.status(201).json(newComment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update a comment (like update the commentIDs array)
router.put('/:id', async (req, res) => {
  try {
    const updated = await Comment.findByIdAndUpdate(req.params.id,{ $set: req.body },{ new: true, runValidators: true }).populate("createdBy", "displayName");
    if (!updated) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE a comment
router.delete('/:id', async (req, res) => {
  try {
    await deleteCommentAndReplies(req.params.id);
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
