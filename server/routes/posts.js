const express = require('express');
const router = express.Router();
const Post = require('../models/posts');
const { deletePostAndComments } = require('./deletionHelpers');

router.post('/:id/vote', async (req, res) => {
  const { type } = req.body;
  const { id }   = req.params;

  try {
    const p = await Post.findById(id);
    if (!p) return res.status(404).json({ error: 'Post not found' });

    if (type === 'upvote') {
      p.voteCount += 1;
    } else if (type === 'downvote') {
      p.voteCount -= 1;
    } else {
      return res.status(400).json({ error: 'Invalid vote type' });
    }

    await p.save();
    return res.json({ voteCount: p.voteCount });
  } catch (err) {
    console.error("Post-vote error:", err);
    return res.status(500).json({ error: 'Server error' });
  }
});


// GET all posts
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('createdBy', 'displayName').lean();                         
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET a single post by ID
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('createdBy', 'displayName');
    if (!post) return res.status(404).json({ error: 'Post not found' });
    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create a new post
router.post('/', async (req, res) => {
  try {
    const newPost = new Post(req.body);
    await newPost.save();
    await newPost.populate('createdBy', 'displayName');
    res.status(201).json(newPost);
  } catch (err) {
    if (err.name === 'ValidationError') {
      // pick the first validation error
      const field = Object.keys(err.errors)[0];
      const message = err.errors[field].message;
      return res.status(400).json({ field, message });
    }
    // any other error
    return res.status(400).json({ field: null, message: err.message });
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
    const updated = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('createdBy', 'displayName');
    if (!updated) return res.status(404).json({ error: 'Post not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE a post
router.delete('/:id', async (req, res) => {
  try {
    await deletePostAndComments(req.params.id);
    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete post" });
  }
});

module.exports = router;
