import { Router } from "express";
import { UserController } from "./user.controller.js";
import auth from "../../middlewares/auth.js";

const router = Router();

// Public routes
router.post("/signup", UserController.signup);
router.post("/verify-otp", UserController.verifySignupOtp);
router.post("/login", UserController.login);
router.post("/refresh-token", UserController.refreshAccessToken);
router.post("/forgot-password", UserController.forgotPassword);
router.post(
  "/verify-forgot-password-otp",
  UserController.verifyForgotPasswordOtp,
);
router.post("/reset-password", UserController.resetPassword);
router.post("/demo-login", UserController.demoLogin);
router.get("/demo-login", UserController.demoLoginConfig);

// Protected routes
router.get("/", auth("ADMIN"), UserController.getAllUsers);
router.post("/approve/:userId", auth("ADMIN"), UserController.approveUser);
router.post("/manager", auth("ADMIN"), UserController.createManagerByAdmin);
router.get(
  "/manager/:managerId/details",
  auth("ADMIN"),
  UserController.getManagerDetails,
);
router.patch("/:userId/restrict", auth("ADMIN"), UserController.restrictUser);
router.delete("/:userId", auth("ADMIN"), UserController.deleteUser);
router.post(
  "/create-account",
  auth("MANAGER"),
  UserController.createAccountByManager,
);
router.get("/me", auth("ADMIN", "MANAGER"), UserController.myProfile);

export const UserRoutes = router;
