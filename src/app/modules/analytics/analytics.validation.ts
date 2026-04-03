import { z } from "zod";

export const analyticsDateRangeSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

export const analyticsQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  period: z
    .enum(["today", "week", "month", "year"])
    .optional()
    .default("month"),
});

export type AnalyticsDateRangeInput = z.infer<typeof analyticsDateRangeSchema>;
export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;
