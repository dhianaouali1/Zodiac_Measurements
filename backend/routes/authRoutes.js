const express = require("express")
const router = express.Router()
const authController = require("../controllers/authController")
//admin/employee login logout session routes
router.post("/login", authController.login)
router.post("/logout", authController.logout)
router.get("/sessions", authController.getSession)
//epmloyee routes
router.post("/addUser", authController.addUser) 
router.get("/users", authController.getAllUsers) 
router.put('/users/:id', authController.updateUser);
router.delete('/users/:id', authController.deleteUser);
//boat management routes
router.get("/boats", authController.getAllBoats)
router.post("/boats", authController.addBoat)
router.put("/boats/:id", authController.updateBoat)
router.delete("/boats/:id", authController.deleteBoat)
module.exports = router
