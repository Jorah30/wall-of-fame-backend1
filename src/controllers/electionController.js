const { db }               = require('../config/database');
const { getCurrentPeriod } = require('../utils/period');

// GET /api/elections/nominees — nominés du département (HOD + HRBP)
const getDepartmentNominees = (req, res) => {
  const { department } = req.user;
  const { period }     = getCurrentPeriod();
  const nominees = db.nominations.filter(
    (n) => n.department === department && n.period === period
  );
  res.json(nominees);
};

// POST /api/elections/vote — vote HOD (12-16) ou départage HRBP (21-24)
const submitElection = (req, res) => {
  const { phase, period } = getCurrentPeriod();
  const { role } = req.user;

  // Vérification de la phase
  if (phase === 'election' && role !== 'HOD')
    return res.status(403).json({ message: "Seuls les HOD peuvent voter durant la phase d'élection." });

  if (phase === 'hrbp_election' && role !== 'HRBP')
    return res.status(403).json({ message: 'Seuls les HRBP peuvent voter durant la phase de départage.' });

  if (phase !== 'election' && phase !== 'hrbp_election')
    return res.status(400).json({
      message: `La période d'élection est fermée. Phase actuelle : ${phase}.`,
      phase,
    });

  const { nomineeId } = req.body;
  if (!nomineeId)
    return res.status(400).json({ message: 'Veuillez sélectionner un candidat.' });

  // Vérifier que la nomination appartient au même département
  const nomination = db.nominations.find(
    (n) => n.id === Number(nomineeId) && n.department === req.user.department && n.period === period
  );
  if (!nomination)
    return res.status(404).json({ message: 'Candidat introuvable dans votre département pour cette période.' });

  // Un seul vote par période par électeur
  const existing = db.elections.find(
    (e) => e.voterId === req.user.id && e.department === req.user.department && e.period === period && e.phase === phase
  );
  if (existing)
    return res.status(400).json({ message: 'Vous avez déjà soumis votre vote pour cette période.' });

  const election = {
    id:          db.elections.length + 1,
    voterId:     req.user.id,
    voterName:   req.user.name,
    voterRole:   req.user.role,
    nominationId: Number(nomineeId),
    nomineeId:   nomination.nomineeId,
    nomineeName: nomination.nomineeName,
    department:  req.user.department,
    period,
    phase,
    createdAt:   new Date().toISOString(),
  };

  db.elections.push(election);
  res.status(201).json({ message: 'Vote enregistré avec succès.', election });
};

// GET /api/elections/history — historique des votes
const getElectionHistory = (req, res) => {
  const { role, department } = req.user;
  const list = role === 'HR_ADMIN'
    ? db.elections
    : db.elections.filter((e) => e.department === department);
  res.json(list);
};

// GET /api/elections/results — résultats avec détection ex æquo
const getResults = (req, res) => {
  const { role, department } = req.user;

  // HR_ADMIN voit tous les départements et toutes les périodes
  // HOD/HRBP voit uniquement son département
  const allPeriods = [...new Set(db.elections.map((e) => e.period))].sort().reverse();
  const periods = allPeriods.length > 0 ? allPeriods : [];

  const results = [];

  for (const p of periods) {
    const depts = role === 'HR_ADMIN'
      ? [...new Set(db.elections.filter((e) => e.period === p).map((e) => e.department))]
      : [department];

    for (const dept of depts) {
      // Votes HOD de la phase élection
      const hodVotes = db.elections.filter(
        (e) => e.period === p && e.department === dept && e.phase === 'election'
      );
      // Vote HRBP de départage
      const hrbpVote = db.elections.find(
        (e) => e.period === p && e.department === dept && e.phase === 'hrbp_election'
      );

      // Décompte
      const tally = {};
      for (const v of hodVotes) {
        tally[v.nomineeId] = tally[v.nomineeId] || { nomineeId: v.nomineeId, nomineeName: v.nomineeName, votes: 0 };
        tally[v.nomineeId].votes += 1;
      }
      const sorted = Object.values(tally).sort((a, b) => b.votes - a.votes);
      if (sorted.length === 0) continue;

      const topScore   = sorted[0].votes;
      const isExAequo  = sorted.filter((t) => t.votes === topScore).length > 1;

      // Si ex æquo et départage HRBP effectué → le gagnant est le choix HRBP
      let winner = sorted[0];
      let resolvedByHRBP = false;
      if (isExAequo && hrbpVote) {
        const hrbpWinner = sorted.find((t) => t.nomineeId === hrbpVote.nomineeId);
        if (hrbpWinner) { winner = hrbpWinner; resolvedByHRBP = true; }
      }

      results.push({
        period:          p,
        department:      dept,
        winner:          isExAequo && !resolvedByHRBP ? null : winner,
        isExAequo,
        resolvedByHRBP,
        pendingHRBP:     isExAequo && !hrbpVote,
        tally:           sorted,
      });
    }
  }

  res.json(results);
};

module.exports = { getDepartmentNominees, submitElection, getElectionHistory, getResults };
