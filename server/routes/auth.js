const express = require('express');
const router = express.Router();
const User = require('../models/user');

router.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, email, displayName, password } = req.body;
    const newUser = new User({
      firstName,
      lastName,
      email,
      displayName,
      passwordHash: password,
      reputation: 100,
      isAdmin: false
    });
    await newUser.save();

    res.status(201).json({
      user: {
        _id:            newUser._id,
        firstName:      newUser.firstName,
        lastName:       newUser.lastName,
        email:          newUser.email,
        displayName:    newUser.displayName,
        reputation:     newUser.reputation,
        isAdmin:        newUser.isAdmin,
        createdAt:      newUser.createdAt
      }
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    res.json({
      user: {
        _id:            user._id,
        firstName:      user.firstName,
        lastName:       user.lastName,
        email:          user.email,
        displayName:    user.displayName,
        reputation:     user.reputation,
        isAdmin:        user.isAdmin,
        createdAt:      user.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;