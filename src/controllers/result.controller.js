const { elections, nominations, uuidv4 } = require('../models/db');

const tiebreaks = [];

const computeResults = (period, department) => {
  const periodElections = elections.filter(e =>
    e.period === period && (!department || e.department === department)
  );

  const tally = {};
  periodElections.forEach(e => {
    if (!tally[e.agentId]) {
      tally[e.agentId] = { agentId: e.agentId, agentName: e.agentName, department: e.department, votes: 0 };
    }
    tally[e.agentId].votes += 1;
  });

  const sorted = Object.values(tally).sort((a, b) => b.votes - a.votes);
  const maxVotes = sorted[0]?.votes || 0;
  const topAgents = sorted.filter(a => a.votes === maxVotes);
  const isExAequo = topAgents.length > 1;

  return { sorted, isExAequo, topAgents, period, department };
};

exports.getResult = (req, res) => {
  const now = new Date();
  const period = req.query.period || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const dept = req.user.role === 'HR_ADMIN' ? req.query.department : req.user.department;

  const result = computeResults(period, dept);
  res.json({ success: true, data: result });
};

exports.getHistory = (req, res) => {
  const dept = req.user.role === 'HR_ADMIN' ? undefined : req.user.department;
  const allPeriods = [...new Set(elections.map(e => e.period))];
  const history = allPeriods.map(p => computeResults(p, dept));
  res.json({ success: true, data: history });
};

exports.submitTiebreak = (req, res) => {
  const { agentId, period } = req.body;
  const { department } = req.user;

  const result = computeResults(period, department);
  if (!result.isExAequo)
    return res.status(400).json({ success: false, message: 'No ex aequo situation' });

  const winner = result.topAgents.find(a => a.agentId === agentId);
  if (!winner)
    return res.status(400).json({ success: false, message: 'Agent not in ex aequo list' });

  const existing = tiebreaks.find(t => t.period === period && t.department === department);
  if (existing)
    return res.status(409).json({ success: false, message: 'Tie-break already submitted for this period' });

  const tb = { id: uuidv4(), ...winner, period, resolvedBy: req.user.id, resolvedAt: new Date().toISOString() };
  tiebreaks.push(tb);
  res.status(201).json({ success: true, message: 'Tie-break resolved', data: tb });
};

exports.getFullHistory = (req, res) => {
  const allPeriods = [...new Set(elections.map(e => e.period))];
  const history = allPeriods.map(p => computeResults(p));
  res.json({ success: true, data: history });
};
