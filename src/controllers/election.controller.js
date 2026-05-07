const { nominations, elections, users, uuidv4 } = require('../models/db');
const { isWindowOpen } = require('../utils/period');

exports.vote = (req, res) => {
  if (!isWindowOpen('election'))
    return res.status(403).json({ success: false, message: 'Election window is closed' });

  const { nominationId } = req.body;
  const hod = req.user;
  const now = new Date();
  const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const alreadyVoted = elections.find(e => e.hodId === hod.id && e.period === period);
  if (alreadyVoted)
    return res.status(409).json({ success: false, message: 'You already voted this month' });

  const nomination = nominations.find(n => n.id === nominationId && n.department === hod.department && n.period === period);
  if (!nomination)
    return res.status(404).json({ success: false, message: 'Nomination not found in your department for this period' });

  const election = {
    id: uuidv4(),
    hodId: hod.id,
    hodName: hod.name,
    nominationId,
    agentId: nomination.agentId,
    agentName: nomination.agentName,
    department: hod.department,
    division: hod.division,
    period,
    createdAt: new Date().toISOString(),
  };

  elections.push(election);
  res.status(201).json({ success: true, message: 'Vote submitted', data: election });
};

exports.getMyElections = (req, res) => {
  const myElections = elections.filter(e => e.hodId === req.user.id);
  res.json({ success: true, data: myElections });
};

exports.getDepartmentElections = (req, res) => {
  const dept = req.user.department;
  const deptElections = elections.filter(e => e.department === dept);
  res.json({ success: true, data: deptElections });
};

exports.getAllElections = (req, res) => {
  res.json({ success: true, data: elections });
};
