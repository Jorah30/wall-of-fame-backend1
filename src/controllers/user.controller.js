const { users } = require('../models/db');

exports.getAgents = (req, res) => {
  const { department } = req.query;
  let agents = users.filter(u => u.role === 'AGENT');
  if (department) agents = agents.filter(a => a.department === department);
  res.json({ success: true, data: agents.map(({ password: _, ...u }) => u) });
};

exports.getAll = (req, res) => {
  res.json({ success: true, data: users.map(({ password: _, ...u }) => u) });
};
