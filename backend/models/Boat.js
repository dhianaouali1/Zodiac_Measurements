const mongoose = require("mongoose");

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
}, { timestamps: true });

module.exports = mongoose.model("Boat", boatSchema);
