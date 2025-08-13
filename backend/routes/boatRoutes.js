const express = require("express");
const router = express.Router();
const boatController = require("../controllers/boatController");

router.get("/boats", boatController.getAllBoats);
router.post("/boats", boatController.addBoat);
router.put("/boats/:id", boatController.updateBoat);
router.delete("/boats/:id", boatController.deleteBoat);

module.exports = router;
