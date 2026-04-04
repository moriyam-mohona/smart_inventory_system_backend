import { Router } from "express";
import auth from "../../middlewares/auth.js";
import { CategoryController } from "./category.controller.js";

const router = Router();

router.get("/", auth("ADMIN", "MANAGER"), CategoryController.getCategories);
router.get(
  "/:id/details",
  auth("ADMIN", "MANAGER"),
  CategoryController.getCategoryDetails,
);
router.post("/", auth("ADMIN", "MANAGER"), CategoryController.createCategory);
router.patch(
  "/:id",
  auth("ADMIN", "MANAGER"),
  CategoryController.updateCategory,
);
router.patch("/:id/ban", auth("ADMIN"), CategoryController.banCategoryByAdmin);
router.delete(
  "/:id",
  auth("MANAGER", "ADMIN"),
  CategoryController.deleteCategory,
);

export const CategoryRoutes = router;
