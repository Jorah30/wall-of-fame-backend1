const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const CATEGORIES = ['earn_customer_loyalty', 'experiment_and_learn_fast', 'get_it_done_together'];

const users = [
  { id: '1', name: 'Alice Mbeki', email: 'alice@company.com', password: bcrypt.hashSync('password', 10), role: 'HOD', department: 'Sales', division: 'Sales' },
  { id: '2', name: 'Bob Kande', email: 'bob@company.com', password: bcrypt.hashSync('password', 10), role: 'HOD', department: 'IT', division: 'IT' },
  { id: '3', name: 'Carol Nkosi', email: 'carol@company.com', password: bcrypt.hashSync('password', 10), role: 'HR_ADMIN', department: 'HR', division: 'HR' },
  { id: '4', name: 'David Lumu', email: 'david@company.com', password: bcrypt.hashSync('password', 10), role: 'HRBP', department: 'Sales', division: 'Sales' },
  { id: '5', name: 'Eve Tshiaba', email: 'eve@company.com', password: bcrypt.hashSync('password', 10), role: 'AGENT', department: 'Sales', division: 'Sales' },
  { id: '6', name: 'Frank Mwamba', email: 'frank@company.com', password: bcrypt.hashSync('password', 10), role: 'AGENT', department: 'Sales', division: 'Sales' },
  { id: '7', name: 'Grace Ilunga', email: 'grace@company.com', password: bcrypt.hashSync('password', 10), role: 'AGENT', department: 'IT', division: 'IT' },
];

const nominations = [];
const elections = [];

module.exports = { users, nominations, elections, CATEGORIES, uuidv4 };
