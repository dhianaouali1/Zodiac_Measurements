const mongoose = require("mongoose");

const ValeurReferenceSchema = new mongoose.Schema({
  min: { type: Number, required: true },
  max: { type: Number, required: true },
}, { _id: false });

const boatSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  type: { type: String, required: true, enum: ["large", "medium", "little"] },
  nombre_points_a_tester: { type: Number, required: true },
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
  valeurs_reference: {
    type: [ValeurReferenceSchema],
    required: true,
    validate: {
      validator: function(arr) {
        return arr.length === this.points_a_tester.length;
      },
      message: "valeurs_reference doit correspondre à points_a_tester",
    },
  },
}, { timestamps: true });

module.exports = mongoose.model("Boat", boatSchema);
