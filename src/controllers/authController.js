const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../config/database');

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('🔐 Tentative de connexion:', email);
    if (!email || !password)
      return res.status(400).json({ message: 'Email et mot de passe requis.' });
    const user = db.users.find((u) => u.email === email);
    if (!user) {
      console.log('❌ Utilisateur non trouvé:', email);
      return res.status(401).json({ message: 'Identifiants incorrects.' });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      console.log('❌ Mot de passe incorrect pour:', email);
      return res.status(401).json({ message: 'Identifiants incorrects.' });
    }
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });
    console.log('✅ Connexion réussie pour:', email, 'Token créé');
    const { password: _, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (err) {
    console.error('❌ Erreur serveur:', err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

const getProfile = (req, res) => {
  const { password: _, ...safeUser } = req.user;
  res.json(safeUser);
};

module.exports = { login, getProfile };
