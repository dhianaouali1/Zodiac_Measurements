const Employe = require("../models/User");
const bcrypt = require("bcrypt");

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
    const hashedPassword = await bcrypt.hash(motDePasse, 10);
    const newUser = new Employe({
      nom,
      prenom,
      email,
      motDePasse: hashedPassword,
      service,
      role: "employe"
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
    const users = await Employe.find({ role: "employe" });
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
