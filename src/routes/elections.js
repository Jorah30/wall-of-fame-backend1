const router = require("express").Router();
const { v4: uuidv4 } = require("uuid");
const auth = require("../middleware/auth");
const { nominations, elections } = require("../db");
const { getCurrentPeriod, isElectionOpen, isTiebreakOpen } = require("../utils/dates");

// GET /api/elections/nominees — nominees in HOD's department for current period
router.get("/nominees", auth(["HOD", "HRBP"]), (req, res) => {
  const { month, year } = getCurrentPeriod();
  const deptNominations = nominations.filter(
    (n) => n.department === req.user.department && n.month === month && n.year === year
  );
  res.json(deptNominations);
});

// GET /api/elections/history — HOD or HRBP history
router.get("/history", auth(["HOD", "HRBP"]), (req, res) => {
  const own = elections.filter(
    (e) => e.hodId === req.user.id && e.department === req.user.department
  );
  res.json(own);
});

// POST /api/elections — HOD votes
router.post("/", auth(["HOD"]), (req, res) => {
  if (!isElectionOpen())
    return res.status(403).json({ message: "La période de vote n'est pas ouverte" });

  const { nomineeId } = req.body;
  const { month, year } = getCurrentPeriod();

  if (!nomineeId) return res.status(400).json({ message: "nomineeId requis" });

  // Nominee must be in HOD's department
  const nomination = nominations.find(
    (n) => n.nomineeId === nomineeId && n.department === req.user.department && n.month === month && n.year === year
  );
  if (!nomination) return res.status(400).json({ message: "Candidat invalide" });

  // Only one vote per HOD per month
  const existing = elections.find(
    (e) => e.hodId === req.user.id && e.month === month && e.year === year
  );
  if (existing) return res.status(409).json({ message: "Vous avez déjà voté ce mois-ci" });

  const election = {
    id: uuidv4(),
    nomineeId,
    nomineeName: nomination.nomineeName,
    hodId: req.user.id,
    hodName: req.user.name,
    department: req.user.department,
    month,
    year,
    isTiebreak: false,
    createdAt: new Date().toISOString(),
  };

  elections.push(election);
  res.status(201).json(election);
});

// POST /api/elections/tiebreak — HRBP resolves tie
router.post("/tiebreak", auth(["HRBP"]), (req, res) => {
  if (!isTiebreakOpen())
    return res.status(403).json({ message: "La période de départage n'est pas ouverte" });

  const { nomineeId } = req.body;
  const { month, year } = getCurrentPeriod();

  if (!nomineeId) return res.status(400).json({ message: "nomineeId requis" });

  const nomination = nominations.find(
    (n) => n.nomineeId === nomineeId && n.department === req.user.department && n.month === month && n.year === year
  );
  if (!nomination) return res.status(400).json({ message: "Candidat invalide" });

  const existing = elections.find(
    (e) => e.hodId === req.user.id && e.month === month && e.year === year && e.isTiebreak
  );
  if (existing) return res.status(409).json({ message: "Vous avez déjà effectué un départage ce mois-ci" });

  const election = {
    id: uuidv4(),
    nomineeId,
    nomineeName: nomination.nomineeName,
    hodId: req.user.id,
    hodName: req.user.name,
    department: req.user.department,
    month,
    year,
    isTiebreak: true,
    createdAt: new Date().toISOString(),
  };

  elections.push(election);
  res.status(201).json(election);
});

module.exports = router;
