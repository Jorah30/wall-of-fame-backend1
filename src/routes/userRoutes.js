const express = require('express');
const router  = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { db } = require('../config/database');

// GET /api/users/agents — agents du département du HOD connecté (pour formulaire nomination)
router.get('/agents', authenticate, authorize('HOD'), (req, res) => {
  const agents = db.users
    .filter((u) => u.department === req.user.department && u.id !== req.user.id)
    .map(({ password: _, ...u }) => u);
  res.json(agents);
});

// GET /api/users/department — tous les membres du département (HOD ou HRBP)
router.get('/department', authenticate, (req, res) => {
  const members = db.users
    .filter((u) => u.department === req.user.department)
    .map(({ password: _, ...u }) => u);
  res.json(members);
});

// GET /api/users — tous les utilisateurs (HR_ADMIN seulement)
router.get('/', authenticate, authorize('HR_ADMIN'), (req, res) => {
  const users = db.users.map(({ password: _, ...u }) => u);
  res.json(users);
});

module.exports = router;
