export type UserRole = "ADMIN" | "MANAGER";

export interface ISignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface ICreateAccountPayload {
  name: string;
  email: string;
  password: string;
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export interface IRefreshTokenPayload {
  refreshToken: string;
}

export interface IVerifyOtpPayload {
  email: string;
  otp: string;
}

export interface IForgotPasswordPayload {
  email: string;
}

export interface IVerifyForgotPasswordOtpPayload {
  email: string;
  otp: string;
}

export interface IResetPasswordPayload {
  email: string;
  resetToken: string;
  newPassword: string;
}

export interface IUserAuthResponse {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  isDeleted: boolean;
  isApproved: boolean;
  isOtpVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

export interface ITokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface IAuthResponse {
  accessToken: string;
  refreshToken: string;
  user: IUserAuthResponse;
}

export interface IPasswordResetResponse {
  resetToken: string;
  message: string;
}
