const jwt = require('jsonwebtoken');
const { db } = require('../config/database');

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'No token provided' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'wall_of_fame_secret');
    req.user = db.users.find(u => u.id === decoded.id);
    if (!req.user) return res.status(401).json({ success: false, message: 'Invalid token' });
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return res.status(403).json({ success: false, message: 'Access denied: insufficient role' });
  next();
};

module.exports = { authenticate, authorize };
