const { db }             = require('../config/database');
const { getCurrentPeriod } = require('../utils/period');
const { nominationsToXLSX } = require('../utils/exportExcel');

const CATEGORIES = ['earn_customer_loyalty', 'experiment_and_learn_fast', 'get_it_done_together'];

// GET /api/nominations — HOD: son département | HR_ADMIN/HRBP: tout
const getNominations = (req, res) => {
  const { role, department } = req.user;
  const list = role === 'HOD'
    ? db.nominations.filter((n) => n.department === department)
    : db.nominations;
  res.json(list);
};

// GET /api/nominations/mine — historique des nominations soumises par ce HOD
const getMyNominations = (req, res) => {
  res.json(db.nominations.filter((n) => n.nominatorId === req.user.id));
};

// POST /api/nominations — création (HOD seulement, fenêtre 5-11 / déc 1-5)
const createNomination = (req, res) => {
  const { phase, period } = getCurrentPeriod();

  if (phase !== 'nomination')
    return res.status(400).json({
      message: `La période de nomination est fermée. Phase actuelle : ${phase}.`,
      phase,
    });

  const { nomineeId, comments } = req.body;

  if (!nomineeId)
    return res.status(400).json({ message: 'Veuillez sélectionner un agent à nominer.' });

  if (!Array.isArray(comments) || comments.length < 2)
    return res.status(400).json({ message: 'Au moins 2 commentaires sont requis.' });

  for (const c of comments) {
    if (!CATEGORIES.includes(c.category))
      return res.status(400).json({ message: `Catégorie invalide : ${c.category}` });
    if (!c.text || c.text.trim().length < 5)
      return res.status(400).json({ message: `Le commentaire pour "${c.category}" est trop court.` });
  }

  const nominee = db.users.find((u) => u.id === Number(nomineeId));
  if (!nominee)
    return res.status(404).json({ message: 'Agent introuvable.' });

  if (nominee.department !== req.user.department)
    return res.status(400).json({ message: 'Vous ne pouvez nommer que des agents de votre propre département.' });

  if (nominee.id === req.user.id)
    return res.status(400).json({ message: 'Vous ne pouvez pas vous nominer vous-même.' });

  const existing = db.nominations.find(
    (n) => n.nomineeId === Number(nomineeId) && n.nominatorId === req.user.id && n.period === period
  );
  if (existing)
    return res.status(400).json({ message: 'Cet agent a déjà été nominé par vous ce mois-ci.' });

  const nomination = {
    id: db.nominations.length + 1,
    nomineeId:        Number(nomineeId),
    nomineeName:      nominee.name,
    nomineeDepartment: nominee.department,
    nominatorId:      req.user.id,
    nominatorName:    req.user.name,
    department:       req.user.department,
    period,
    comments,
    status: 'submitted',
    createdAt: new Date().toISOString(),
  };

  db.nominations.push(nomination);
  res.status(201).json({ message: 'Nomination soumise avec succès.', nomination });
};

// GET /api/nominations/export — export .xlsx (HR_ADMIN seulement)
const exportNominations = (req, res) => {
  try {
    const buffer = nominationsToXLSX(db.nominations);
    const filename = `nominations-${new Date().toISOString().slice(0,7)}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur lors de la génération du fichier Excel." });
  }
};

module.exports = { getNominations, getMyNominations, createNomination, exportNominations };
