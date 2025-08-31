const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");   
const boatRoutes = require("./routes/boatRoutes"); 
const testRoutes = require('./routes/testRoutes');
require("dotenv").config();

const app = express();

// 1. Middleware JSON
app.use(express.json());

// 2. Middleware CORS
const allowedOrigins = ["http://localhost:5173", "http://localhost:5174"];
app.use(cors({
  origin: function(origin, callback) {
    // allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      return callback(new Error("CORS policy: Origin not allowed"));
    }
  },
  methods: ["GET","POST","PUT","DELETE","OPTIONS"],
  allowedHeaders: ["Content-Type","Authorization"],
  credentials: true
}));

// 3. Debug middleware (optionnel)
app.use((req, res, next) => {
  console.log(`\n===== ${req.method} ${req.path} =====`);
  console.log("Origin:", req.headers.origin);
  console.log("Body:", req.body);
  res.on('finish', () => {
    console.log("Status Code:", res.statusCode);
    console.log("Access-Control-Allow-Origin:", res.getHeader('Access-Control-Allow-Origin'));
  });
  next();
});

// 4. Routes
app.use("/api/auth", authRoutes);   
app.use("/api/users", userRoutes);  
app.use("/api/boats", boatRoutes); 
app.use('/api/tests', testRoutes); 

module.exports = app;
