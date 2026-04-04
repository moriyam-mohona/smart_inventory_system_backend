import { z } from "zod";
const objectIdRegex = /^[a-f\d]{24}$/i;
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
        includeBanned: z.coerce.boolean().optional(),
        page: z.coerce.number().int().min(1).optional(),
        limit: z.coerce.number().int().min(1).max(100).optional(),
    }),
});
const updateCategorySchema = z.object({
    body: z.object({
        name: z
            .string()
            .trim()
            .min(2, "Category name must be at least 2 characters")
            .max(100),
    }),
});
const objectIdParamSchema = z.object({
    params: z.object({
        id: z.string().regex(objectIdRegex, "Invalid category id"),
    }),
});
const categoryDetailsParamSchema = objectIdParamSchema;
export const CategoryValidation = {
    createCategorySchema,
    categoryQuerySchema,
    updateCategorySchema,
    objectIdParamSchema,
    categoryDetailsParamSchema,
};
