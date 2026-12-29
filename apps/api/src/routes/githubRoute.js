import express from "express";

import {
    connectGitHub,
    githubCallback,
} from "../controllers/githubController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Start GitHub connection
router.get("/connect", authMiddleware, connectGitHub);

// GitHub OAuth callback
router.get("/callback", githubCallback);

export default router;
