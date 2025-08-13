const express = require("express");
const app = express();
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");   
const boatRoutes = require("./routes/boatRoutes"); 
require("dotenv").config();

// IMPORTANT: Parse JSON body FIRST, before any other middleware
app.use(express.json());

// 1. First completely reset ALL headers
app.use((req, res, next) => {
  // Remove all CORS-related headers
  const corsHeaders = [
    'Access-Control-Allow-Origin',
    'Access-Control-Allow-Methods',
    'Access-Control-Allow-Headers',
    'Access-Control-Allow-Credentials'
  ];
  
  corsHeaders.forEach(header => res.removeHeader(header));
  next();
});

// 2. Apply strict CORS policy
app.use((req, res, next) => {
  const allowedOrigins = new Set([
    "http://localhost:5173",
    "http://localhost:5174"
  ]);

  const origin = req.headers.origin;
  
  if (allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  next();
});

// 3. Debug middleware (now req.body will be available)
app.use((req, res, next) => {
  console.log('\n===== Incoming Request =====');
  console.log('Method:', req.method);
  console.log('Origin:', req.headers.origin);
  console.log('Path:', req.path);
  console.log('Body:', req.body); // This will now show the parsed body
  
  res.on('finish', () => {
    console.log('\n===== Response Headers =====');
    console.log('Access-Control-Allow-Origin:', res.getHeader('Access-Control-Allow-Origin'));
    console.log('Status Code:', res.statusCode);
  });
  
  next();
});

app.use("/api/auth", authRoutes);   
app.use("/api/users", userRoutes);  
app.use("/api/boats", boatRoutes);  


module.exports = app;