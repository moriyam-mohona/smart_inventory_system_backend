import { Router } from "express";
import auth from "../../middlewares/auth.js";
import { DashboardController } from "./dashboard.controller.js";

const router = Router();

router.get(
  "/",
  auth("ADMIN", "MANAGER"),
  DashboardController.getDashboardSummary,
);

export const DashboardRoutes = router;
