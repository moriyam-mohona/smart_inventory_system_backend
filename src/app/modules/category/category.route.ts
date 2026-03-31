import { Router } from "express";
import auth from "../../middlewares/auth.js";
import { CategoryController } from "./category.controller.js";

const router = Router();

router.get("/", auth("ADMIN", "MANAGER"), CategoryController.getCategories);
router.post("/", auth("ADMIN", "MANAGER"), CategoryController.createCategory);

export const CategoryRoutes = router;
