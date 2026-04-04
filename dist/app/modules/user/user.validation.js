import { z } from "zod";
const passwordRule = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(64, "Password cannot exceed 64 characters")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter")
    .regex(/[a-z]/, "Password must include at least one lowercase letter")
    .regex(/[0-9]/, "Password must include at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must include at least one special character");
const signupSchema = z.object({
    body: z.object({
        name: z
            .string()
            .trim()
            .min(2, "Name must be at least 2 characters")
            .max(100),
        email: z.email().transform((value) => value.trim().toLowerCase()),
        password: passwordRule,
    }),
});
const createAccountSchema = z.object({
    body: z.object({
        name: z
            .string()
            .trim()
            .min(2, "Name must be at least 2 characters")
            .max(100),
        email: z.email().transform((value) => value.trim().toLowerCase()),
        password: passwordRule,
    }),
});
const loginSchema = z.object({
    body: z.object({
        email: z.email().transform((value) => value.trim().toLowerCase()),
        password: z.string().min(1, "Password is required"),
    }),
});
const refreshTokenSchema = z.object({
    body: z.object({
        refreshToken: z.string().min(10, "refreshToken is required"),
    }),
});
const verifyOtpSchema = z.object({
    body: z.object({
        email: z.email().transform((value) => value.trim().toLowerCase()),
        otp: z.string().min(6, "OTP must be 6 digits").max(6),
    }),
});
const forgotPasswordSchema = z.object({
    body: z.object({
        email: z.email().transform((value) => value.trim().toLowerCase()),
    }),
});
const verifyForgotPasswordOtpSchema = z.object({
    body: z.object({
        email: z.email().transform((value) => value.trim().toLowerCase()),
        otp: z.string().min(6, "OTP must be 6 digits").max(6),
    }),
});
const resetPasswordSchema = z.object({
    body: z.object({
        email: z.email().transform((value) => value.trim().toLowerCase()),
        resetToken: z
            .string()
            .trim()
            .min(1, "Reset token is required. Get it from /auth/verify-forgot-password-otp"),
        newPassword: z
            .string()
            .min(8, "New password must be at least 8 characters")
            .max(64, "New password cannot exceed 64 characters")
            .regex(/[A-Z]/, "New password must include at least one uppercase letter")
            .regex(/[a-z]/, "New password must include at least one lowercase letter")
            .regex(/[0-9]/, "New password must include at least one number")
            .regex(/[^A-Za-z0-9]/, "New password must include at least one special character"),
    }),
});
export const UserValidation = {
    signupSchema,
    createAccountSchema,
    loginSchema,
    refreshTokenSchema,
    verifyOtpSchema,
    forgotPasswordSchema,
    verifyForgotPasswordOtpSchema,
    resetPasswordSchema,
};
