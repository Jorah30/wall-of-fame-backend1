const XLSX = require('xlsx');

/**
 * Génère un vrai fichier .xlsx avec toutes les nominations
 */
function nominationsToXLSX(nominations) {
  const rows = nominations.map((n) => ({
    'ID':            n.id,
    'Nominé':        n.nomineeName,
    'Département':   n.department,
    'Nominé par':    n.nominatorName,
    'Période':       n.period,
    'Statut':        n.status,
    'Earn Customer Loyalty':     (n.comments.find(c => c.category === 'earn_customer_loyalty')?.text)     || '',
    'Experiment & Learn Fast':   (n.comments.find(c => c.category === 'experiment_and_learn_fast')?.text) || '',
    'Get It Done Together':      (n.comments.find(c => c.category === 'get_it_done_together')?.text)      || '',
    'Date de soumission':        new Date(n.createdAt).toLocaleDateString('fr-FR'),
  }));

  const ws = XLSX.utils.json_to_sheet(rows);

  // Largeurs de colonnes
  ws['!cols'] = [
    { wch: 5 }, { wch: 22 }, { wch: 15 }, { wch: 22 },
    { wch: 10 }, { wch: 12 },
    { wch: 35 }, { wch: 35 }, { wch: 35 },
    { wch: 18 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Nominations');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

module.exports = { nominationsToXLSX };
