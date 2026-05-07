// db.js — In-memory store (replace with PostgreSQL/MongoDB in production)
const bcrypt = require("bcryptjs");

const HASH = (p) => bcrypt.hashSync(p, 10);

const users = [
  { id: "u1", name: "Alice Mbemba",    email: "alice@wof.cd",  password: HASH("password123"), role: "HOD",      department: "Customer Care",  avatar: "AM" },
  { id: "u2", name: "Bruno Luzolo",    email: "bruno@wof.cd",  password: HASH("password123"), role: "HOD",      department: "Technology",     avatar: "BL" },
  { id: "u3", name: "Carine Nsimba",   email: "carine@wof.cd", password: HASH("password123"), role: "HRBP",     department: "Customer Care",  avatar: "CN" },
  { id: "u4", name: "David Kasongo",   email: "david@wof.cd",  password: HASH("password123"), role: "HRBP",     department: "Technology",     avatar: "DK" },
  { id: "u5", name: "Eva Tshiambi",    email: "eva@wof.cd",    password: HASH("password123"), role: "HR_ADMIN", department: "HR",             avatar: "ET" },
  // Agents (nominees pool)
  { id: "a1", name: "Fiston Monga",    email: "fiston@wof.cd", password: HASH("password123"), role: "AGENT",    department: "Customer Care",  avatar: "FM" },
  { id: "a2", name: "Grace Lumu",      email: "grace@wof.cd",  password: HASH("password123"), role: "AGENT",    department: "Customer Care",  avatar: "GL" },
  { id: "a3", name: "Henri Baka",      email: "henri@wof.cd",  password: HASH("password123"), role: "AGENT",    department: "Technology",     avatar: "HB" },
  { id: "a4", name: "Ingrid Mvula",    email: "ingrid@wof.cd", password: HASH("password123"), role: "AGENT",    department: "Technology",     avatar: "IM" },
];

const nominations = []; // { id, nomineeId, hodId, department, month, year, comments: {category: string}, createdAt }
const elections   = []; // { id, nomineeId, hodId, department, month, year, createdAt }
const results     = []; // { id, winnerId, department, month, year, publishedBy, createdAt }

module.exports = { users, nominations, elections, results };
