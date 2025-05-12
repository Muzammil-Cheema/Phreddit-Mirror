const express = require('express');
const router = express.Router();
const Post = require('../models/posts.js');
const User = require('../models/user.js');

const { ObjectId } = require('mongoose').Types;

function requireAuth(req, res, next) {
  if(!req.user) return res.status(401).json({ error: 'login required' });
  next();
}

router.post('/:postId/vote', async (req, res) => {
  const { postId } = req.params;
  const { type }   = req.body; // 'upvote' or 'downvote'
  const uid        = req.user._id;

  if (req.user.reputation < 50) {
    return res.status(403).json({ error: 'Reputation too low to vote' });
  }

  const post = await Post.findById(postId).populate('upvotedBy downvotedBy');
  if (!post) return res.status(404).json({ error: 'Post not found' });

  // Prevent double voting
  if (post.upvotedBy.some(u=>u._id.equals(uid)) ||
      post.downvotedBy.some(u=>u._id.equals(uid))) {
    return res.status(400).json({ error: 'Already voted' });
  }

  // Apply vote
  let delta = 0, repDelta = 0;
  if (type === 'upvote') {
    post.upvotedBy.push(uid);
    delta =  1;
    repDelta = 5;
  } else {
    post.downvotedBy.push(uid);
    delta = -1;
    repDelta = -10;
  }
  post.voteCount += delta;
  await post.save();

  // Update post author’s reputation
  await User.findByIdAndUpdate(post.postedBy, { $inc: { reputation: repDelta } });

  res.json({ voteCount: post.voteCount });
});

// GET all posts
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find()
    .populate('upvotedBy downvotedBy', '_id')
    .lean();
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET a single post by ID
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('upvotedBy downvotedBy', '_id')
      .lean();
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create a new post
router.post('/', requireAuth, async (req, res) => {
  try {
    const newPost = new Post({
      ...req.body,
      postedBy: req.user._id
    });
    await newPost.save();
    res.status(201).json(newPost);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Updates full posts array 
router.put('/', async (req, res) => {
  const posts = req.body;
  try {
    await Promise.all(posts.map(p =>
      Post.findByIdAndUpdate(p._id, p, { new: true })
    ));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update a post (e.g. increment views, edit content)
router.put('/:id', async (req, res) => {
  try {
    const updated = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: 'Post not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE a post
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Post.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Post not found' });
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
