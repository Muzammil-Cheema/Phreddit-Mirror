const express = require('express');
const router = express.Router();
const Comment = require('../models/comments.js');
const User = require('../models/user.js');

function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'login required' });
  next();
}

router.post('/:commentId/vote', requireAuth, async (req, res) => {
  const { commentId } = req.params;
  const { type }      = req.body;
  const uid           = req.user._id;

  if (req.user.reputation < 50) {
    return res.status(403).json({ error: 'Reputation too low to vote' });
  }

  const comment = await Comment.findById(commentId).populate('upvotedBy downvotedBy');
  if (!comment) return res.status(404).json({ error: 'Comment not found' });

  if (comment.upvotedBy.includes(uid) || comment.downvotedBy.includes(uid)) {
    return res.status(400).json({ error: 'Already voted' });
  }

  let delta = 0, repDelta = 0;
  if (type === 'upvote') {
    comment.upvotedBy.push(uid);
    delta =  1;
    repDelta = 5;
  } else {
    comment.downvotedBy.push(uid);
    delta = -1;
    repDelta = -10;
  }
  comment.voteCount += delta;
  await comment.save();
  await User.findByIdAndUpdate(comment.commentedBy, { $inc: { reputation: repDelta } });

  res.json({ voteCount: comment.voteCount });
});

// GET all comments
router.get('/', async (req, res) => {
  try {
    const comments = await Comment.find();
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET a single comment by ID
router.get('/:id', async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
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
    res.status(201).json(newComment);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update a comment (e.g. add a reply ID)
router.put('/:id', async (req, res) => {
  try {
    const updated = await Comment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: 'Comment not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE a comment
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Comment.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Comment not found' });
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
