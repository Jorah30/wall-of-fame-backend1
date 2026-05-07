/**
 * Retourne la phase active et la période en cours.
 * Règles :
 *   Mois normal  : nomination 5–11 | election 12–16 | hrbp_election 21–24 | results 25+
 *   Décembre     : nomination 1–5  | election 6–9   | hrbp_election 14–15 | results 16+
 */
function getCurrentPeriod() {
  const now   = new Date();
  const day   = now.getDate();
  const month = now.getMonth() + 1; // 1-12
  const year  = now.getFullYear();
  const period = `${year}-${String(month).padStart(2, '0')}`;
  const isDec  = month === 12;

  let phase = 'closed';

  if (isDec) {
    if      (day >= 1  && day <= 5)  phase = 'nomination';
    else if (day >= 6  && day <= 9)  phase = 'election';
    else if (day >= 14 && day <= 15) phase = 'hrbp_election';
    else if (day >= 16)              phase = 'results';
  } else {
    if      (day >= 5  && day <= 11) phase = 'nomination';
    else if (day >= 12 && day <= 16) phase = 'election';
    else if (day >= 21 && day <= 24) phase = 'hrbp_election';
    else if (day >= 25)              phase = 'results';
  }

  return { phase, period, day, month, year };
}

module.exports = { getCurrentPeriod };
