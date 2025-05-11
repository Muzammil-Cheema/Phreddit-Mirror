const express = require('express');
const router = express.Router();
const User = require('../models/user');

router.post('/auth/register', async (req, res) => {
    const { firstName, lastName, displayName, email, password, isAdmin } = req.body;
    try {
        const newUser = new User({
            firstName, lastName, displayName, email,
            passwordHash: password,
            isAdmin: Boolean(isAdmin),
            reputation: isAdmin ? 1000 : 100
        });
        await newUser.save();
        res.status(201).json({ message: 'User created' });
    }   catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.post('/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if(!user) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await user.comparePassword(password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    res.json({
        _id: user._id,
        displayName: user.displayName,
        email: user.email,
        reputation: user.reputation,
        isAdmin: user.isAdmin
    });
});

module.exports = router;