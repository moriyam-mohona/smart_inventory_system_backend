import { Router } from "express";
import { UserController } from "./user.controller.js";
import auth from "../../middlewares/auth.js";

const router = Router();

router.get("/", auth("ADMIN"), UserController.getAllUsers);
router.get("/me", auth("ADMIN", "MANAGER"), UserController.myProfile);

router.post("/signup", UserController.signup);
router.post("/login", UserController.login);
router.post("/refresh-token", UserController.refreshAccessToken);
router.post("/demo-login", UserController.demoLogin);
router.get("/demo-login", UserController.demoLoginConfig);

export const UserRoutes = router;
