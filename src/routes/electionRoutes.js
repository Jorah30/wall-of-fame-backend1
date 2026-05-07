const express = require('express');
const router = express.Router();
const { getDepartmentNominees, submitElection, getElectionHistory, getResults } = require('../controllers/electionController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/nominees', authenticate, authorize('HOD', 'HRBP'), getDepartmentNominees);
router.post('/vote', authenticate, authorize('HOD', 'HRBP'), submitElection);
router.get('/history', authenticate, getElectionHistory);
router.get('/results', authenticate, getResults);

module.exports = router;
