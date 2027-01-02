import express from "express";

import {
    connectGitHub,
    githubCallback,
    getGitHubInstallations,
    getGitHubRepositories,
} from "../controllers/githubController.js";

import authMiddleware from "../middleware/authmiddleware.js";

const router = express.Router();

// Start GitHub connection
router.get("/connect", authMiddleware, connectGitHub);

// GitHub OAuth callback
router.get("/callback", githubCallback);
router.get("/installations", authMiddleware, getGitHubInstallations);

router.get("/repositories", authMiddleware, getGitHubRepositories);

export default router;
