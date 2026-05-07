const router = require('express').Router();
const ctrl = require('../controllers/election.controller');
const { authenticate, authorize } = require('../middleware/auth');
router.post('/', authenticate, authorize('HOD'), ctrl.vote);
router.get('/mine', authenticate, authorize('HOD'), ctrl.getMyElections);
router.get('/department', authenticate, authorize('HOD', 'HRBP'), ctrl.getDepartmentElections);
router.get('/', authenticate, authorize('HR_ADMIN'), ctrl.getAllElections);
module.exports = router;
