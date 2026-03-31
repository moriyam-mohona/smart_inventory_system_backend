import { z } from "zod";

const createCategorySchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Category name must be at least 2 characters")
      .max(100),
  }),
});

const categoryQuerySchema = z.object({
  query: z.object({
    searchTerm: z.string().trim().optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }),
});

export const CategoryValidation = {
  createCategorySchema,
  categoryQuerySchema,
};
