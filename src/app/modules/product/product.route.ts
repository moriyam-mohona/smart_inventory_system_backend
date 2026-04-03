import { Router } from "express";
import auth from "../../middlewares/auth.js";
import { ProductController } from "./product.controller.js";

const router = Router();

router.get("/", auth("ADMIN", "MANAGER"), ProductController.getProducts);
router.get("/:id", auth("ADMIN", "MANAGER"), ProductController.getProductById);
router.post("/", auth("ADMIN", "MANAGER"), ProductController.createProduct);
router.patch("/:id", auth("ADMIN", "MANAGER"), ProductController.updateProduct);
router.patch(
  "/:id/restock",
  auth("ADMIN", "MANAGER"),
  ProductController.restockProduct,
);
router.patch(
  "/:id/deactivate",
  auth("ADMIN", "MANAGER"),
  ProductController.deactivateProduct,
);

export const ProductRoutes = router;
