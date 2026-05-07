const { nominations, users, CATEGORIES, uuidv4 } = require('../models/db');
const { isWindowOpen } = require('../utils/period');

exports.nominate = (req, res) => {
  if (!isWindowOpen('nomination'))
    return res.status(403).json({ success: false, message: 'Nomination window is closed' });

  const { agentId, comments } = req.body;
  const hod = req.user;
  const now = new Date();
  const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  // HOD can nominate one agent per month per department
  const existing = nominations.find(n => n.hodId === hod.id && n.period === period);
  if (existing)
    return res.status(409).json({ success: false, message: 'You already submitted a nomination this month' });

  const agent = users.find(u => u.id === agentId && u.role === 'AGENT' && u.department === hod.department);
  if (!agent)
    return res.status(404).json({ success: false, message: 'Agent not found in your department' });

  // Validate at least 2 comments across categories
  if (!comments || Object.keys(comments).length < 2)
    return res.status(400).json({ success: false, message: 'Provide comments for at least 2 categories' });

  const nomination = {
    id: uuidv4(),
    hodId: hod.id,
    hodName: hod.name,
    agentId,
    agentName: agent.name,
    department: hod.department,
    division: hod.division,
    period,
    comments,
    createdAt: new Date().toISOString(),
  };

  nominations.push(nomination);
  res.status(201).json({ success: true, message: 'Nomination submitted', data: nomination });
};

exports.getMyNominations = (req, res) => {
  const myNoms = nominations.filter(n => n.hodId === req.user.id);
  res.json({ success: true, data: myNoms });
};

exports.getAllNominations = (req, res) => {
  res.json({ success: true, data: nominations });
};

exports.getDepartmentNominations = (req, res) => {
  const dept = req.user.department;
  const now = new Date();
  const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const deptNoms = nominations.filter(n => n.department === dept && n.period === period);
  res.json({ success: true, data: deptNoms });
};

exports.exportNominations = (req, res) => {
  const XLSX = require('xlsx');
  const rows = nominations.map(n => ({
    Period: n.period,
    Department: n.department,
    Division: n.division,
    HOD: n.hodName,
    Agent: n.agentName,
    Comments: JSON.stringify(n.comments),
    'Submitted At': n.createdAt,
  }));
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Nominations');
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Disposition', 'attachment; filename=nominations.xlsx');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.send(buf);
};
