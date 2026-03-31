import { Router } from "express";
import auth from "../../middlewares/auth.js";
import { ActivityLogController } from "./activityLog.controller.js";

const router = Router();

router.get(
  "/",
  auth("ADMIN", "MANAGER"),
  ActivityLogController.getRecentActivities,
);

export const ActivityLogRoutes = router;
