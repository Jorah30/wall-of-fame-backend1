const router = require('express').Router();
const ctrl = require('../controllers/result.controller');
const { authenticate, authorize } = require('../middleware/auth');
router.get('/', authenticate, ctrl.getResult);
router.get('/history', authenticate, ctrl.getHistory);
router.get('/all', authenticate, authorize('HR_ADMIN'), ctrl.getFullHistory);
router.post('/tiebreak', authenticate, authorize('HRBP'), ctrl.submitTiebreak);
module.exports = router;
