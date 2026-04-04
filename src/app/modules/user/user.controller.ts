import { Request, Response } from "express";
import { UserService } from "./user.service.js";
import catchAsync from "../../../shared/catchAsync.js";
import sendResponse from "../../../shared/sendResponse.js";
import { UserValidation } from "./user.validation.js";
import config from "../../../config/index.js";
import ApiError from "../../../errors/apiError.js";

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
    message: result.message,
    data: result,
  });
});

const verifySignupOtp = catchAsync(async (req: Request, res: Response) => {
  const parsed = UserValidation.verifyOtpSchema.parse({ body: req.body });
  const result = await UserService.verifySignupOtp(parsed.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.message,
    data: result,
  });
});

const approveUser = catchAsync(async (req: Request, res: Response) => {
  const userId = String(req.params.userId);

  if (!userId) {
    throw new ApiError(400, "userId is required");
  }

  const result = await UserService.approveUser(userId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.message,
    data: result.user,
  });
});

const createManagerByAdmin = catchAsync(async (req: Request, res: Response) => {
  const parsed = UserValidation.createAccountSchema.parse({ body: req.body });
  const result = await UserService.createManagerByAdmin(
    parsed.body,
    req.user?.userId ? String(req.user.userId) : undefined,
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: result.message,
    data: result.user,
  });
});

const restrictUser = catchAsync(async (req: Request, res: Response) => {
  const userId = String(req.params.userId);

  if (!userId) {
    throw new ApiError(400, "userId is required");
  }

  const result = await UserService.restrictUser(
    userId,
    req.user?.userId ? String(req.user.userId) : undefined,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.message,
    data: result.user,
  });
});

const deleteUser = catchAsync(async (req: Request, res: Response) => {
  const userId = String(req.params.userId);

  if (!userId) {
    throw new ApiError(400, "userId is required");
  }

  const result = await UserService.deleteUser(
    userId,
    req.user?.userId ? String(req.user.userId) : undefined,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.message,
    data: result.user,
  });
});

const getManagerDetails = catchAsync(async (req: Request, res: Response) => {
  const managerId = String(req.params.managerId);

  if (!managerId) {
    throw new ApiError(400, "managerId is required");
  }

  const result = await UserService.getManagerDetails(managerId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Manager details retrieved successfully",
    data: result,
  });
});

const createAccountByManager = catchAsync(
  async (req: Request, res: Response) => {
    const parsed = UserValidation.createAccountSchema.parse({ body: req.body });
    const managerId = String(req.user?.userId);

    const result = await UserService.createAccountByManager(
      managerId,
      parsed.body,
    );

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: result.message,
      data: result,
    });
  },
);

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

const forgotPassword = catchAsync(async (req: Request, res: Response) => {
  const parsed = UserValidation.forgotPasswordSchema.parse({ body: req.body });
  const result = await UserService.forgotPassword(parsed.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.message,
    data: { email: result.email },
  });
});

const verifyForgotPasswordOtp = catchAsync(
  async (req: Request, res: Response) => {
    const parsed = UserValidation.verifyForgotPasswordOtpSchema.parse({
      body: req.body,
    });
    const result = await UserService.verifyForgotPasswordOtp(parsed.body);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: result.message,
      data: { resetToken: result.resetToken },
    });
  },
);

const resetPassword = catchAsync(async (req: Request, res: Response) => {
  const parsed = UserValidation.resetPasswordSchema.parse({ body: req.body });
  const result = await UserService.resetPassword(parsed.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.message,
    data: null,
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
  verifySignupOtp,
  approveUser,
  createManagerByAdmin,
  createAccountByManager,
  restrictUser,
  deleteUser,
  getManagerDetails,
  login,
  refreshAccessToken,
  forgotPassword,
  verifyForgotPasswordOtp,
  resetPassword,
  myProfile,
  demoLoginConfig,
  demoLogin,
};
