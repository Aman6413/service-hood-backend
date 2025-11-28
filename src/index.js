import dotenv from "dotenv";
dotenv.config();

import "./db/mongoose.js";
import express from "express";
import router from "./routes/routes.js";
import cors from "cors";

const port = process.env.PORT || 5000;

const app = express();

// Enable CORS
app.use(cors({
    origin: "*",       // Allow all origins
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
  }));

// Parse JSON requests
app.use(express.json({ limit: "10mb" }));

// Simple logger middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Routes
app.use("/api", router);

// Start server
app.listen(port, () => {
    console.log(`🚀 ServiceHood backend running on port ${port}`);
});
