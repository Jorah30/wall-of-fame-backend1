# 🏆 Wall Of Fame — Backend API

> REST API powering the Wall Of Fame employee recognition platform.  
> Built with **Node.js** and **Express.js**.

---

## 📋 Overview

The Wall Of Fame API manages the full employee-of-the-month lifecycle:

| Step | Description | Window |
|------|-------------|--------|
| **0 – Auth** | Login / profile | Always |
| **1 – Nomination** | HODs nominate agents | 5–11 (Dec: 1–5) |
| **2 – Election / Vote** | HODs vote for best nominee | 12–16 (Dec: 6–9) |
| **3 – Tiebreak** | HRBPs resolve ties | 21–24 (Dec: 14–15) |
| **4 – Results** | Winners published & exported | Always |

---

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/wall-of-fame-backend.git
cd wall-of-fame-backend
npm install
cp .env.example .env   # Edit JWT_SECRET before production use
npm run dev            # Development (nodemon)
# or
npm start              # Production
```

The API will be available at `http://localhost:4000`.

---

## 🔐 Authentication

All protected routes require a Bearer token in the `Authorization` header.

```
Authorization: Bearer <token>
```

### Roles

| Role | Permissions |
|------|------------|
| `HOD` | Nominate, vote, view own department |
| `HRBP` | Tiebreak, view own department results |
| `HR_ADMIN` | View all nominations, export Excel |
| `AGENT` | Read-only profile |

### Seed Accounts (development)

| Email | Password | Role | Department |
|-------|----------|------|------------|
| alice@wof.cd | password123 | HOD | Customer Care |
| bruno@wof.cd | password123 | HOD | Technology |
| carine@wof.cd | password123 | HRBP | Customer Care |
| david@wof.cd | password123 | HRBP | Technology |
| eva@wof.cd | password123 | HR_ADMIN | HR |

---

## 📡 API Endpoints

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Login with email & password |
| `GET` | `/api/auth/me` | Get current user profile |

**Login request body:**
```json
{
  "email": "alice@wof.cd",
  "password": "password123"
}
```

**Login response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "u1", "name": "Alice Mbemba", "role": "HOD", "department": "Customer Care" }
}
```

---

### Nominations `(HOD, HR_ADMIN, HRBP)`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/nominations` | All nominations (HR_ADMIN) or dept (HOD/HRBP) |
| `GET` | `/api/nominations/history` | HOD's personal nomination history |
| `GET` | `/api/nominations/agents` | Agents in HOD's department |
| `POST` | `/api/nominations` | Submit a nomination |

**POST body:**
```json
{
  "nomineeId": "a1",
  "comments": {
    "earn_customer_loyalty": "Exceptional client satisfaction scores this month.",
    "get_it_done_together": "Led cross-team collaboration on the new dashboard."
  }
}
```

> ⚠️ Requires at least **2 category comments** and an **open nomination window**.

---

### Elections `(HOD, HRBP)`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/elections/nominees` | Nominees in requester's department for current period |
| `GET` | `/api/elections/history` | Election history |
| `POST` | `/api/elections` | HOD submits a vote |
| `POST` | `/api/elections/tiebreak` | HRBP resolves a tie |

**POST body:**
```json
{ "nomineeId": "a1" }
```

---

### Results `(HOD, HR_ADMIN, HRBP)`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/results` | All results |
| `GET` | `/api/results/current` | Current month winner for dept |
| `GET` | `/api/results/history` | Historical results |
| `GET` | `/api/results/export` | Download nominees as `.xlsx` (HR_ADMIN only) |

---

## 🗂 Project Structure

```
wall-of-fame-backend/
├── src/
│   ├── index.js              # Express app entry point
│   ├── db.js                 # In-memory store + seed data
│   ├── middleware/
│   │   └── auth.js           # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js           # Auth routes
│   │   ├── nominations.js    # Nomination routes
│   │   ├── elections.js      # Election & tiebreak routes
│   │   └── results.js        # Results & export routes
│   └── utils/
│       └── dates.js          # Nomination/election window logic
├── .env.example
├── package.json
└── README.md
```

---

## ⚙️ Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `4000` | HTTP port |
| `JWT_SECRET` | — | **Required** — secret key for JWT signing |
| `NODE_ENV` | `development` | Environment |

---

## 🏭 Production Notes

- Replace the in-memory store (`src/db.js`) with **PostgreSQL** (via Prisma or Sequelize) or **MongoDB** (via Mongoose).
- Set a strong `JWT_SECRET` (≥ 32 random characters).
- Add rate limiting (`express-rate-limit`) and helmet for security headers.
- Use a process manager like **PM2** or containerize with **Docker**.

---

## 📄 License

MIT — © Wall Of Fame Project
