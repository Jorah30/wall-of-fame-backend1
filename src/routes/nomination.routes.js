const router = require('express').Router();
const ctrl = require('../controllers/nomination.controller');
const { authenticate, authorize } = require('../middleware/auth');
router.post('/', authenticate, authorize('HOD'), ctrl.nominate);
router.get('/mine', authenticate, authorize('HOD'), ctrl.getMyNominations);
router.get('/department', authenticate, authorize('HOD', 'HRBP'), ctrl.getDepartmentNominations);
router.get('/', authenticate, authorize('HR_ADMIN'), ctrl.getAllNominations);
router.get('/export', authenticate, authorize('HR_ADMIN'), ctrl.exportNominations);
module.exports = router;
