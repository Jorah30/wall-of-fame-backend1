require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { seedDatabase } = require('./config/database');

const authRoutes = require('./routes/authRoutes');
const nominationRoutes = require('./routes/nominationRoutes');
const electionRoutes = require('./routes/electionRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
const corsOrigin = process.env.FRONTEND_URL || 'http://localhost:3000';
app.use(cors({ 
  origin: (origin, callback) => {
    // Allow requests from localhost on any port or from the configured FRONTEND_URL
    if (!origin || origin.startsWith('http://localhost:') || origin === corsOrigin) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true 
}));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'Wall Of Fame API is running' }));
app.get('/api/phase', (req, res) => {
  const { getCurrentPeriod } = require('./utils/period');
  res.json(getCurrentPeriod());
});

app.use('/api/auth', authRoutes);
app.use('/api/nominations', nominationRoutes);
app.use('/api/elections', electionRoutes);
app.use('/api/users', userRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route introuvable.' }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Erreur interne du serveur.' });
});

seedDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Wall Of Fame API démarrée sur http://localhost:${PORT}`);
    console.log(`📋 Phase actuelle: ${require('./utils/period').getCurrentPeriod().phase}`);
  });
});
