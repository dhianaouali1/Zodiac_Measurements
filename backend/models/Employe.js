const mongoose = require("mongoose");

const employeSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  prenom: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  motDePasse: { type: String, required: true },
  service: { type: String, required: true, trim: true },
}, { timestamps: true });

module.exports = mongoose.model("Employe", employeSchema);
