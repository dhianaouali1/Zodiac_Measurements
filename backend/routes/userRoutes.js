const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

router.post("/add", userController.addUser);
router.get("/list", userController.getAllUsers);
router.put("/edit/:id", userController.updateUser);
router.delete("/delete/:id", userController.deleteUser);

module.exports = router;
