const express = require('express');
const router = express.Router();
const Post = require('../models/posts');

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
    // re-populate so that the client can immediately see displayName
    await newPost.populate('createdBy', 'displayName');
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
