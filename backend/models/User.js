const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  motDePasse: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["admin", "employe"],
    default: "employe",
  },
}, { timestamps: true });

const employeSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: true,
    trim: true,
  },
  prenom: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  motDePasse: {
    type: String,
    required: true,
  },
  service: {
    type: String,
    required: true,
    trim: true,
  },
}, { timestamps: true });

const bateauSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    required: true,
    enum: ["large", "medium", "little"],
  },
  nombre_points_a_tester: {
    type: Number,
    required: true,
  },
  points_a_tester: {
    type: [String],
    required: true,
    validate: {
      validator: function(arr) {
        return arr.length > 0;
      },
      message: "Au moins un point à tester est requis.",
    },
  },
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
const Employe = mongoose.model("Employe", employeSchema);
const Boats = mongoose.model("Bateau", bateauSchema);

module.exports = { User, Employe, Boats };