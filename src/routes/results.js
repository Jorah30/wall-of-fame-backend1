const router = require("express").Router();
const { v4: uuidv4 } = require("uuid");
const XLSX = require("xlsx");
const auth = require("../middleware/auth");
const { users, nominations, elections, results } = require("../db");
const { getCurrentPeriod } = require("../utils/dates");

// Helper: compute winner for a department/period
const computeWinner = (department, month, year) => {
  const deptElections = elections.filter(
    (e) => e.department === department && e.month === month && e.year === year && !e.isTiebreak
  );
  if (!deptElections.length) return null;

  const tally = {};
  deptElections.forEach((e) => {
    tally[e.nomineeId] = (tally[e.nomineeId] || 0) + 1;
  });

  const maxVotes = Math.max(...Object.values(tally));
  const leaders = Object.entries(tally)
    .filter(([, v]) => v === maxVotes)
    .map(([id]) => id);

  // Tie: check tiebreak
  if (leaders.length > 1) {
    const tiebreak = elections.find(
      (e) => e.department === department && e.month === month && e.year === year && e.isTiebreak
    );
    return tiebreak ? { winnerId: tiebreak.nomineeId, isTie: true } : { winnerId: null, isTie: true };
  }

  return { winnerId: leaders[0], isTie: false };
};

// GET /api/results — all departments results
router.get("/", auth(["HOD", "HR_ADMIN", "HRBP"]), (req, res) => {
  const { role, department } = req.user;
  const list = role === "HR_ADMIN" ? results : results.filter((r) => r.department === department);
  res.json(list);
});

// GET /api/results/current — current month result for requester's dept
router.get("/current", auth(["HOD", "HRBP"]), (req, res) => {
  const { month, year } = getCurrentPeriod();
  const { department } = req.user;
  const winner = computeWinner(department, month, year);
  if (!winner) return res.json({ message: "Pas encore de résultat disponible", winner: null });

  let winnerUser = null;
  if (winner.winnerId) {
    const u = users.find((u) => u.id === winner.winnerId);
    if (u) { const { password: _, ...rest } = u; winnerUser = rest; }
  }
  res.json({ month, year, department, winner: winnerUser, isTie: winner.isTie });
});

// GET /api/results/history
router.get("/history", auth(["HOD", "HR_ADMIN", "HRBP"]), (req, res) => {
  const { role, department } = req.user;
  const list = role === "HR_ADMIN" ? results : results.filter((r) => r.department === department);
  res.json(list);
});

// GET /api/results/export — HR_ADMIN: export nominees as Excel
router.get("/export", auth(["HR_ADMIN"]), (req, res) => {
  const rows = nominations.map((n) => ({
    Département: n.department,
    Candidat: n.nomineeName,
    "Nominé par": n.hodName,
    Mois: n.month,
    Année: n.year,
    "earn_customer_loyalty": n.comments.earn_customer_loyalty || "",
    "experiment_and_learn_fast": n.comments.experiment_and_learn_fast || "",
    "get_it_done_together": n.comments.get_it_done_together || "",
    "Date de nomination": n.createdAt,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Nominations");

  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  res.setHeader("Content-Disposition", "attachment; filename=nominations.xlsx");
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.send(buf);
});

module.exports = router;
