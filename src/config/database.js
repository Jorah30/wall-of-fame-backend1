const bcrypt = require('bcryptjs');

// In-memory database (replace with real DB in production)
const db = {
  users: [],
  nominations: [],
  elections: [],
  results: [],
};

// Seed data
async function seedDatabase() {
  const hash = (pw) => bcrypt.hashSync(pw, 10);

  db.users = [
    { id: 1, name: 'Alice Dupont', email: 'alice@company.com', password: hash('password123'), role: 'HOD', department: 'Sales', avatar: 'AD' },
    { id: 2, name: 'Bob Martin', email: 'bob@company.com', password: hash('password123'), role: 'HOD', department: 'IT', avatar: 'BM' },
    { id: 3, name: 'Claire Morel', email: 'claire@company.com', password: hash('password123'), role: 'HR_ADMIN', department: 'HR', avatar: 'CM' },
    { id: 4, name: 'David Leclerc', email: 'david@company.com', password: hash('password123'), role: 'HRBP', department: 'Sales', avatar: 'DL' },
    { id: 5, name: 'Emma Bernard', email: 'emma@company.com', password: hash('password123'), role: 'EMPLOYEE', department: 'Sales', avatar: 'EB' },
    { id: 6, name: 'François Petit', email: 'francois@company.com', password: hash('password123'), role: 'EMPLOYEE', department: 'IT', avatar: 'FP' },
    { id: 7, name: 'Grace Leroy', email: 'grace@company.com', password: hash('password123'), role: 'EMPLOYEE', department: 'Sales', avatar: 'GL' },
    { id: 8, name: 'Henri Simon', email: 'henri@company.com', password: hash('password123'), role: 'HOD', department: 'Finance', avatar: 'HS' },
  ];

  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  db.nominations = [
    {
      id: 1,
      nomineeId: 5,
      nomineeName: 'Emma Bernard',
      nomineeDepartment: 'Sales',
      nominatorId: 1,
      nominatorName: 'Alice Dupont',
      department: 'Sales',
      period: thisMonth,
      comments: [
        { category: 'earn_customer_loyalty', text: 'Emma consistently goes above and beyond for every client.' },
        { category: 'get_it_done_together', text: 'She is a true team player who uplifts everyone around her.' },
      ],
      status: 'submitted',
      createdAt: new Date(now.getFullYear(), now.getMonth(), 6).toISOString(),
    },
    {
      id: 2,
      nomineeId: 7,
      nomineeName: 'Grace Leroy',
      nomineeDepartment: 'Sales',
      nominatorId: 1,
      nominatorName: 'Alice Dupont',
      department: 'Sales',
      period: thisMonth,
      comments: [
        { category: 'experiment_and_learn_fast', text: 'Grace introduced a new CRM workflow that saved 4 hours per week.' },
        { category: 'earn_customer_loyalty', text: 'Her customer satisfaction scores are the highest in the team.' },
      ],
      status: 'submitted',
      createdAt: new Date(now.getFullYear(), now.getMonth(), 7).toISOString(),
    },
    {
      id: 3,
      nomineeId: 6,
      nomineeName: 'François Petit',
      nomineeDepartment: 'IT',
      nominatorId: 2,
      nominatorName: 'Bob Martin',
      department: 'IT',
      period: thisMonth,
      comments: [
        { category: 'get_it_done_together', text: 'François resolved the critical infrastructure issue in record time.' },
        { category: 'experiment_and_learn_fast', text: 'He proactively implemented automated monitoring that prevented 3 outages.' },
      ],
      status: 'submitted',
      createdAt: new Date(now.getFullYear(), now.getMonth(), 8).toISOString(),
    },
  ];

  db.elections = [];
  db.results = [];

  console.log('✅ Database seeded successfully');
}

module.exports = { db, seedDatabase };
