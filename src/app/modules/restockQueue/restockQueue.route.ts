import { Router } from "express";
import auth from "../../middlewares/auth.js";
import { RestockQueueController } from "./restockQueue.controller.js";

const router = Router();

router.get(
  "/",
  auth("ADMIN", "MANAGER"),
  RestockQueueController.listRestockQueue,
);
router.patch(
  "/:id/resolve",
  auth("ADMIN", "MANAGER"),
  RestockQueueController.resolveRestockQueueItem,
);

export const RestockQueueRoutes = router;
