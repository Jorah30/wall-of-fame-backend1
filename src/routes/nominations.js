const router = require("express").Router();
const { v4: uuidv4 } = require("uuid");
const auth = require("../middleware/auth");
const { users, nominations } = require("../db");
const { getCurrentPeriod, isNominationOpen } = require("../utils/dates");

const CATEGORIES = ["earn_customer_loyalty", "experiment_and_learn_fast", "get_it_done_together"];

// GET /api/nominations — HR_ADMIN: all | HOD: own department
router.get("/", auth(["HOD", "HR_ADMIN", "HRBP"]), (req, res) => {
  const { role, department } = req.user;
  const list = role === "HR_ADMIN"
    ? nominations
    : nominations.filter((n) => n.department === department);
  res.json(list);
});

// GET /api/nominations/history — HOD history
router.get("/history", auth(["HOD"]), (req, res) => {
  const own = nominations.filter((n) => n.hodId === req.user.id);
  res.json(own);
});

// GET /api/nominations/agents — agents in HOD's department
router.get("/agents", auth(["HOD"]), (req, res) => {
  const agents = users.filter(
    (u) => u.role === "AGENT" && u.department === req.user.department
  );
  res.json(agents.map(({ password: _, ...a }) => a));
});

// POST /api/nominations
router.post("/", auth(["HOD"]), (req, res) => {
  if (!isNominationOpen())
    return res.status(403).json({ message: "La période de nomination n'est pas ouverte" });

  const { nomineeId, comments } = req.body;
  const { month, year } = getCurrentPeriod();

  if (!nomineeId) return res.status(400).json({ message: "nomineeId requis" });

  // Validate nominee exists in same department
  const nominee = users.find((u) => u.id === nomineeId && u.department === req.user.department);
  if (!nominee) return res.status(400).json({ message: "Agent introuvable dans votre département" });

  // Max 1 nomination per HOD per month
  const existing = nominations.find(
    (n) => n.hodId === req.user.id && n.month === month && n.year === year
  );
  if (existing) return res.status(409).json({ message: "Vous avez déjà soumis une nomination ce mois-ci" });

  // Validate at least 2 comments
  const validComments = comments && typeof comments === "object"
    ? Object.fromEntries(Object.entries(comments).filter(([, v]) => v?.trim()))
    : {};
  if (Object.keys(validComments).length < 2)
    return res.status(400).json({ message: "Au moins 2 commentaires de catégories sont requis" });

  const nomination = {
    id: uuidv4(),
    nomineeId,
    nomineeName: nominee.name,
    hodId: req.user.id,
    hodName: req.user.name,
    department: req.user.department,
    month,
    year,
    comments: validComments,
    createdAt: new Date().toISOString(),
  };

  nominations.push(nomination);
  res.status(201).json(nomination);
});

module.exports = router;
