const Boat = require("../models/Boat");

exports.getAllBoats = async (req, res) => {
  try {
    const boats = await Boat.find();
    res.status(200).json(boats);
  } catch (error) {
    console.error("Erreur récupération bateaux:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

exports.addBoat = async (req, res) => {
  const { nom, type, nombre_points_a_tester, points_a_tester, valeurs_reference } = req.body;

  if (!nom || !type || !nombre_points_a_tester || !points_a_tester || !Array.isArray(points_a_tester)) {
    return res.status(400).json({ message: "Tous les champs sont requis et points_a_tester doit être un tableau." });
  }

  if (nombre_points_a_tester !== points_a_tester.length) {
    return res.status(400).json({ message: "Le nombre de points à tester ne correspond pas à la longueur du tableau." });
  }

  if (!valeurs_reference || !Array.isArray(valeurs_reference) || valeurs_reference.length !== points_a_tester.length) {
  return res.status(400).json({ message: "valeurs_reference doit être un tableau de la même longueur que points_a_tester." });
  }

  try {
    const newBoat = new Boat({
      nom,
      type,
      nombre_points_a_tester,
      points_a_tester,
      valeurs_reference
    });

    await newBoat.save();
    res.status(201).json({ message: "Bateau ajouté avec succès.", bateau: newBoat });
  } catch (error) {
    console.error("Erreur ajout bateau:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

exports.updateBoat = async (req, res) => {
  const { nom, type, nombre_points_a_tester, points_a_tester, valeurs_reference } = req.body;

  if (!nom || !type || !nombre_points_a_tester || !points_a_tester || !Array.isArray(points_a_tester)) {
    return res.status(400).json({ message: "Tous les champs sont requis et points_a_tester doit être un tableau." });
  }

  if (nombre_points_a_tester !== points_a_tester.length) {
    return res.status(400).json({ message: "Le nombre de points à tester ne correspond pas à la longueur du tableau." });
  }

  if (!valeurs_reference || !Array.isArray(valeurs_reference) || valeurs_reference.length !== points_a_tester.length) {
  return res.status(400).json({ message: "valeurs_reference doit être un tableau de la même longueur que points_a_tester." });
  }

  try {
    const updatedBoat = await Boat.findByIdAndUpdate(
      req.params.id,
      { nom, type, nombre_points_a_tester, points_a_tester, valeurs_reference },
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
    const boat = await Boat.findByIdAndDelete(req.params.id);
    if (!boat) {
      return res.status(404).json({ message: "Bateau non trouvé." });
    }
    res.status(200).json({ message: "Bateau supprimé avec succès." });
  } catch (error) {
    console.error("Erreur lors de la suppression du bateau:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};

exports.getBoatById = async (req, res) => {
  try {
    const boat = await Boat.findById(req.params.id);
    if (!boat) {
      return res.status(404).json({ message: "Bateau non trouvé." });
    }
    res.status(200).json(boat);
  } catch (error) {
    console.error("Erreur récupération bateau:", error);
    res.status(500).json({ message: "Erreur serveur." });
  }
};