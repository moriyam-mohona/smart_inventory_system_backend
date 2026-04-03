import { Router } from "express";
import auth from "../../middlewares/auth.js";
import { OrderController } from "./order.controller.js";

const router = Router();

router.get("/", auth("ADMIN", "MANAGER"), OrderController.getOrders);
router.get("/:id", auth("ADMIN", "MANAGER"), OrderController.getOrderDetails);
router.post("/", auth("ADMIN", "MANAGER"), OrderController.createOrder);
router.patch(
  "/:id/status",
  auth("ADMIN", "MANAGER"),
  OrderController.updateOrderStatus,
);
router.patch(
  "/:id/cancel",
  auth("ADMIN", "MANAGER"),
  OrderController.cancelOrder,
);

export const OrderRoutes = router;
