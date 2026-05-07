// Returns { month, year } for the current cycle
const getCurrentPeriod = () => {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
};

// Nomination window: 5–11 each month, except December 1–5
const isNominationOpen = () => {
  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth() + 1;
  if (month === 12) return day >= 1 && day <= 5;
  return day >= 5 && day <= 11;
};

// Election window: 12–16 each month, except December 6–9
const isElectionOpen = () => {
  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth() + 1;
  if (month === 12) return day >= 6 && day <= 9;
  return day >= 12 && day <= 16;
};

// Tiebreak window (HRBP): 21–24, except December 14–15
const isTiebreakOpen = () => {
  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth() + 1;
  if (month === 12) return day >= 14 && day <= 15;
  return day >= 21 && day <= 24;
};

module.exports = { getCurrentPeriod, isNominationOpen, isElectionOpen, isTiebreakOpen };
