const { User, Employe, Boats } = require("../models/User");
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

exports.addUser = async (req, res) => {
  const { nom, prenom, email, motDePasse, service } = req.body;
  if (!nom || !prenom || !email || !motDePasse || !service) {
    return res.status(400).json({ message: "Tous les champs sont requis." });
  }

  try {
    const existingUser = await Employe.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email déjà utilisé." });
    }
    const newUser = new Employe({
      nom,
      prenom,
      email,
      motDePasse,
      service,
    });

    await newUser.save();
    res.status(201).json({ message: "Utilisateur ajouté avec succès.", user: newUser });
  } catch (error) {
    console.error("Erreur ajout utilisateur:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await Employe.find();
    res.status(200).json(users);
  } catch (error) {
    console.error("Erreur récupération users:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { nom, prenom, email, motDePasse, service } = req.body;
    const updatedUser = await Employe.findByIdAndUpdate(
      req.params.id,
      { nom, prenom, email, motDePasse, service },
      { new: true }
    );
    res.status(200).json(updatedUser);
  } catch (err) {
    console.error("Erreur lors de la mise à jour de l'utilisateur:", err);
    res.status(500).json({ message: "Erreur lors de la mise à jour." });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await Employe.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Utilisateur supprimé" });
  } catch (err) {
    console.error("Erreur lors de la suppression de l'utilisateur:", err);
    res.status(500).json({ message: "Erreur lors de la suppression." });
  }
};

// Boat management
exports.getAllBoats = async (req, res) => {
  try {
    const boats = await Boats.find();
    res.status(200).json(boats);
  } catch (error) {
    console.error("Erreur récupération bateaux:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

exports.addBoat = async (req, res) => {
  const { nom, type, nombre_points_a_tester, points_a_tester } = req.body;

  if (!nom || !type || !nombre_points_a_tester || !points_a_tester || !Array.isArray(points_a_tester)) {
    return res.status(400).json({ message: "Tous les champs sont requis et points_a_tester doit être un tableau." });
  }

  if (nombre_points_a_tester !== points_a_tester.length) {
    return res.status(400).json({ message: "Le nombre de points à tester ne correspond pas à la longueur du tableau." });
  }

  try {
    const newBoat = new Boats({
      nom,
      type,
      nombre_points_a_tester,
      points_a_tester,
    });

    await newBoat.save();
    res.status(201).json({ message: "Bateau ajouté avec succès.", bateau: newBoat });
  } catch (error) {
    console.error("Erreur ajout bateau:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

exports.updateBoat = async (req, res) => {
  const { nom, type, nombre_points_a_tester, points_a_tester } = req.body;

  if (!nom || !type || !nombre_points_a_tester || !points_a_tester || !Array.isArray(points_a_tester)) {
    return res.status(400).json({ message: "Tous les champs sont requis et points_a_tester doit être un tableau." });
  }

  if (nombre_points_a_tester !== points_a_tester.length) {
    return res.status(400).json({ message: "Le nombre de points à tester ne correspond pas à la longueur du tableau." });
  }

  try {
    const updatedBoat = await Boats.findByIdAndUpdate(
      req.params.id,
      { nom, type, nombre_points_a_tester, points_a_tester },
      { new: true, runValidators: true }
    );

    if (!updatedBoat) {
      return res.status(404).json({ message: "Bateau non trouvé." });
    }

    res.status(200).json({ message: "Bateau modifié avec succès.", bateau: updatedBoat });
  } catch (error) {
    console.error("Erreur lors de la mise à jour du bateau:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

exports.deleteBoat = async (req, res) => {
  try {
    const boat = await Boats.findByIdAndDelete(req.params.id);
    if (!boat) {
      return res.status(404).json({ message: "Bateau non trouvé." });
    }
    res.status(200).json({ message: "Bateau supprimé avec succès." });
  } catch (error) {
    console.error("Erreur lors de la suppression du bateau:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};