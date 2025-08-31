const express = require("express");
const router = express.Router();
const boatController = require("../controllers/boatController");

router.get("/get", boatController.getAllBoats);
router.post("/add", boatController.addBoat);
router.put("/update/:id", boatController.updateBoat);
router.delete("/delete/:id", boatController.deleteBoat);
router.get("/:id", boatController.getBoatById);


module.exports = router;
