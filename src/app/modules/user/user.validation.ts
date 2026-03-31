import { z } from "zod";

const passwordRule = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(64, "Password cannot exceed 64 characters")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter")
  .regex(/[a-z]/, "Password must include at least one lowercase letter")
  .regex(/[0-9]/, "Password must include at least one number")
  .regex(
    /[^A-Za-z0-9]/,
    "Password must include at least one special character",
  );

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

export const UserValidation = {
  signupSchema,
  loginSchema,
  refreshTokenSchema,
};
