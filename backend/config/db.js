const mongoose = require("mongoose")

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log("MonoDB connecté")
    } catch (error) {
        console.error("erreur de connexion MongoDB", error)
        process.exit(1)
    }
}

module.exports = connectDB