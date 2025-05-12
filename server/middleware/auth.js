module.exports = (req, res, next) => {
    if (!req.user) return res.status(401).json({
        error: 'Not authenticated' 
    });
    next();
};
const User = require('../models/user.js');
module.exports = async function(req, res, next) {
  if (req.session?.userId) {
    req.user = await User.findById(req.session.userId);
  }
  next();
};