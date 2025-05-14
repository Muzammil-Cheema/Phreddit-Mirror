module.exports = (req, res, next) => {
    if (!req.user) return res.status(401).json({
        error: 'Not authenticated' 
    });
    next();
};
module.exports = function ensureAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Not logged in' });
  next();
};