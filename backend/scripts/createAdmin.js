require("dotenv").config()
const mongoose = require ("mongoose")
const bcrypt = require ("bcrypt")
const User = require ("../models/User")
const connectDB = require ("../config/db")

async function createAdmin (){
    try{
        await connectDB()

        const emailAdmin = "admin@zodiac.com"

        const existingAdmin = await User.findOne({ email: emailAdmin})
        if (existingAdmin){
            console.log("Un compte admin existe déjà avec cet email.")
            process.exit(0)
        }

        const hashedPassword = await bcrypt.hash("admin123",10)

        const adminUser = new User ({
            nom : "Admin",
            prenom : "Principal",
            email: emailAdmin,
            motDePasse: hashedPassword,
            role: "admin"
        })     
        
        await adminUser.save()
        console.log("Compte admin créé avec succès !")

        process.exit(0)
    } catch (error){
        console.error("Erreur lors de la création du compte admin :", error)
        process.exit(1)
    }
}

createAdmin()