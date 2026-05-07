const router  = require("express").Router();
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const { users } = require("../db");

// POST /api/auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email et mot de passe requis" });

  const user = users.find((u) => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ message: "Identifiants incorrects" });

  const token = jwt.sign(
    { id: user.id, name: user.name, role: user.role, department: user.department, avatar: user.avatar },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );

  const { password: _, ...profile } = user;
  res.json({ token, user: profile });
});

// GET /api/auth/me
router.get("/me", require("../middleware/auth")(), (req, res) => {
  const user = users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: "Utilisateur introuvable" });
  const { password: _, ...profile } = user;
  res.json(profile);
});

module.exports = router;
