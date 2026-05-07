const express = require('express');
const router  = express.Router();
const {
  getNominations, getMyNominations, createNomination, exportNominations
} = require('../controllers/nominationController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/export', authenticate, authorize('HR_ADMIN'), exportNominations);   // avant /:id
router.get('/mine',   authenticate, authorize('HOD'),      getMyNominations);
router.get('/',       authenticate,                        getNominations);
router.post('/',      authenticate, authorize('HOD'),      createNomination);

module.exports = router;
