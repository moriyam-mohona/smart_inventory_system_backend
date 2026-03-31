import { Request, Response } from "express";
import { UserService } from "./user.service.js";
import catchAsync from "../../../shared/catchAsync.js";
import sendResponse from "../../../shared/sendResponse.js";
import { UserValidation } from "./user.validation.js";
import config from "../../../config/index.js";

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const users = await UserService.getAllUsers();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Users retrieved successfully",
    data: users,
  });
});

const signup = catchAsync(async (req: Request, res: Response) => {
  const parsed = UserValidation.signupSchema.parse({ body: req.body });
  const result = await UserService.signup(parsed.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Signup successful",
    data: result,
  });
});

const login = catchAsync(async (req: Request, res: Response) => {
  const parsed = UserValidation.loginSchema.parse({ body: req.body });
  const result = await UserService.login(parsed.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Login successful",
    data: result,
  });
});

const refreshAccessToken = catchAsync(async (req: Request, res: Response) => {
  const parsed = UserValidation.refreshTokenSchema.parse({ body: req.body });
  const result = await UserService.refreshToken(parsed.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Access token refreshed",
    data: result,
  });
});

const myProfile = catchAsync(async (req: Request, res: Response) => {
  const profile = await UserService.getMyProfile(String(req.user.userId));

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Profile retrieved successfully",
    data: profile,
  });
});

const demoLoginConfig = catchAsync(async (_req: Request, res: Response) => {
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Demo login metadata for frontend",
    data: {
      email: process.env.DEMO_USER_EMAIL || "demo@inventory.com",
      loginEndpoint: `${config.backend_url || ""}/api/v1/auth/login`,
      demoLoginEndpoint: `${config.backend_url || ""}/api/v1/auth/demo-login`,
      redirectAfterLogin: "/dashboard",
    },
  });
});

const demoLogin = catchAsync(async (_req: Request, res: Response) => {
  const result = await UserService.demoLogin();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Demo login successful",
    data: result,
  });
});

export const UserController = {
  getAllUsers,
  signup,
  login,
  refreshAccessToken,
  myProfile,
  demoLoginConfig,
  demoLogin,
};
