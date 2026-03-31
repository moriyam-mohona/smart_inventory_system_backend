import prisma from "../../../lib/prisma.js";
import ApiError from "../../../errors/apiError.js";
import { compareItem, hashItem } from "../../../utils/hashAndCompareItem.js";
import { jwtHelpers } from "../../../utils/jwtHelpers.js";
import config from "../../../config/index.js";
import {
  ILoginPayload,
  IRefreshTokenPayload,
  ISignupPayload,
  ITokenPayload,
  IUserAuthResponse,
} from "./user.interface.js";

const getAllUsers = async () => {
  return await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

const signup = async (payload: ISignupPayload) => {
  const normalizedEmail = payload.email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new ApiError(409, "Email is already registered");
  }

  const passwordHash = await hashItem(payload.password);

  const user = await prisma.user.create({
    data: {
      name: payload.name,
      email: normalizedEmail,
      passwordHash,
      role: "MANAGER",
    },
  });

  const tokenPayload: ITokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = jwtHelpers.generateToken(
    tokenPayload,
    config.jwt.jwt_secret,
    config.jwt.expires_in,
  );

  const refreshToken = jwtHelpers.generateToken(
    tokenPayload,
    config.jwt.refresh_token_secret,
    config.jwt.refresh_token_expires_in,
  );

  const safeUser: IUserAuthResponse = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  return {
    accessToken,
    refreshToken,
    user: safeUser,
  };
};

const login = async (payload: ILoginPayload) => {
  const normalizedEmail = payload.email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "This account is deactivated");
  }

  const isPasswordMatched = await compareItem(
    payload.password,
    user.passwordHash,
  );

  if (!isPasswordMatched) {
    throw new ApiError(401, "Invalid email or password");
  }

  const tokenPayload: ITokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const accessToken = jwtHelpers.generateToken(
    tokenPayload,
    config.jwt.jwt_secret,
    config.jwt.expires_in,
  );

  const refreshToken = jwtHelpers.generateToken(
    tokenPayload,
    config.jwt.refresh_token_secret,
    config.jwt.refresh_token_expires_in,
  );

  const safeUser: IUserAuthResponse = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  return {
    accessToken,
    refreshToken,
    user: safeUser,
  };
};

const refreshToken = async (payload: IRefreshTokenPayload) => {
  const decoded = jwtHelpers.verifyToken(
    payload.refreshToken,
    config.jwt.refresh_token_secret,
  );

  const user = await prisma.user.findUnique({
    where: { id: String(decoded.userId) },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const tokenPayload: ITokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  return {
    accessToken: jwtHelpers.generateToken(
      tokenPayload,
      config.jwt.jwt_secret,
      config.jwt.expires_in,
    ),
  };
};

const demoLogin = async () => {
  const demoEmail = process.env.DEMO_USER_EMAIL;
  const demoPassword = process.env.DEMO_USER_PASSWORD;

  if (!demoEmail || !demoPassword) {
    throw new ApiError(
      500,
      "Demo credentials are not configured in environment variables",
    );
  }

  return login({
    email: demoEmail,
    password: demoPassword,
  });
};

const getMyProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
};

export const UserService = {
  getAllUsers,
  signup,
  login,
  refreshToken,
  demoLogin,
  getMyProfile,
};
