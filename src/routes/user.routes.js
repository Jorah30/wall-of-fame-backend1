const router = require('express').Router();
const { getAgents, getAll } = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middleware/auth');
router.get('/agents', authenticate, getAgents);
router.get('/', authenticate, authorize('HR_ADMIN'), getAll);
module.exports = router;
