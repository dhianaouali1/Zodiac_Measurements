const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
  console.log('Request headers:', req.headers);
  console.log('Request body:', req.body);
  if (!req.body) {
    return res.status(400).json({ message: "Request body is missing or invalid." });
  }
  const { email, motDePasse } = req.body;
  if (!email || !motDePasse) {
    return res.status(400).json({ message: "Email and motDePasse are required." });
  }
  try {
    const user = await User.findOne({ email });
    console.log('User found:', user);
    if (!user) {
      return res.status(401).json({ message: "Utilisateur non trouvé." });
    }
    const isPasswordValid = await bcrypt.compare(motDePasse, user.motDePasse);
    console.log('Password valid:', isPasswordValid);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Mot de passe incorrect." });
    }
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
    res.json({ token, role: user.role, userId: user._id });
  } catch (error) {
    console.error("Erreur login:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

exports.logout = async (req, res) => {
  try {
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Erreur logout:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

exports.getSession = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('nom email role');
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }
    if (user.role !== 'admin') {
      return res.status(403).json({ message: "Accès admin requis." });
    }
    res.json({
      id: user._id,
      name: user.nom,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    console.error("Erreur getSession:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

