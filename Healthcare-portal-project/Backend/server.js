
const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const appointmentRoutes = require("./routes/appointmentRoutes");

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;

    res.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected ? "ok" : "unavailable",
        database: databaseConnected ? "connected" : "disconnected"
    });
});

// Database protection middleware
app.use("/api/appointments", (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            success: false,
            message: "Database service is temporarily unavailable"
        });
    }

    next();
});

// Appointment routes
app.use("/api/appointments", appointmentRoutes);

// Root API
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Healthcare+ API is running"
    });
});

// MongoDB connection with retry
async function connectToMongo() {
    while (true) {
        try {
            if (!process.env.MONGO_URI) {
                throw new Error("MONGO_URI environment variable is missing");
            }

            await mongoose.connect(process.env.MONGO_URI, {
                serverSelectionTimeoutMS: 10000
            });

            console.log("MongoDB connected successfully");
            return;
        } catch (error) {
            console.error("MongoDB connection failed:", error.message);
            console.log("Retrying MongoDB connection in 5 seconds...");

            await new Promise(resolve => setTimeout(resolve, 5000));
        }
    }
}

// Start server only after database connection
async function startServer() {
    await connectToMongo();

    app.listen(port, "0.0.0.0", () => {
        console.log(`Server listening on port ${port}`);
    });
}

startServer();
