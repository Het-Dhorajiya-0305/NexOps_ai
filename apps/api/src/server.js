import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";

import dashBoardRoute from "./routes/dashBoardRoute.js";
import authRoute from "./routes/authRoute.js"
import projectRoute from "./routes/projectRoute.js";
import githubRoute from "./routes/githubRoute.js";

const app = express();

const PORT = process.env.PORT;

// Middleware
app.use(helmet());

app.use(
    cors({
        origin: "http://localhost:3000",
        credentials: true,
    })
);

app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

// Welcome route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to NexOps API",
        status: "Running",
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "NexOps AI backend is healthy",
        database:
            mongoose.connection.readyState === 1
                ? "Connected"
                : "Disconnected",
        timestamp: new Date(),
    });
});

// Dashboard routes
app.use("/api/dashboard", dashBoardRoute);
app.use("/api/auth", authRoute);
app.use("/api/projects", projectRoute);
app.use("/api/github", githubRoute);

// MongoDB connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL);

        console.log("MongoDB Atlas connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

connectDB();