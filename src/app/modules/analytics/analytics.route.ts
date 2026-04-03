import express from "express";
import { AnalyticsController } from "./analytics.controller.js";
import auth from "../../middlewares/auth.js";

const router = express.Router();

// Admin analytics routes
router.get(
  "/admin/dashboard",
  auth("ADMIN"),
  AnalyticsController.getAdminAnalyticsDashboard,
);

// Manager analytics routes
router.get(
  "/manager/dashboard",
  auth("ADMIN", "MANAGER"),
  AnalyticsController.getManagerAnalyticsDashboard,
);

export default router;
