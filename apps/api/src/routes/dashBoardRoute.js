import express from "express";
import { getDashboardStats,getDeploymentAnalytics,getRecentDeployments,getSystemHealth,chatWithAI } from "../controllers/dashBoardController.js";


const router = express.Router();

router.get("/stats", getDashboardStats);
router.get("/analytics", getDeploymentAnalytics);
router.get("/recent-deployments", getRecentDeployments);
router.get("/system-health", getSystemHealth);
router.post("/chat", chatWithAI);


export default router;