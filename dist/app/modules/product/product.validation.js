import { z } from "zod";
const objectIdRegex = /^[a-f\d]{24}$/i;
const createProductSchema = z.object({
    body: z.object({
        name: z.string().trim().min(2).max(120),
        categoryId: z.string().regex(objectIdRegex, "Invalid categoryId"),
        price: z.coerce.number().positive("Price must be greater than 0"),
        stockQuantity: z.coerce.number().int().min(0),
        minStockThreshold: z.coerce.number().int().min(1).default(5),
        sku: z.string().trim().max(60).optional(),
        status: z.enum(["ACTIVE", "OUT_OF_STOCK"]).optional(),
    }),
});
const updateProductSchema = z.object({
    body: z.object({
        name: z.string().trim().min(2).max(120).optional(),
        categoryId: z
            .string()
            .regex(objectIdRegex, "Invalid categoryId")
            .optional(),
        price: z.coerce.number().positive().optional(),
        stockQuantity: z.coerce.number().int().min(0).optional(),
        minStockThreshold: z.coerce.number().int().min(1).optional(),
        sku: z.string().trim().max(60).optional(),
        status: z.enum(["ACTIVE", "OUT_OF_STOCK"]).optional(),
        isActive: z.boolean().optional(),
    }),
});
const restockProductSchema = z.object({
    body: z.object({
        restockQuantity: z.coerce.number().int().min(1),
        note: z.string().trim().max(250).optional(),
    }),
});
const productQuerySchema = z.object({
    query: z.object({
        searchTerm: z.string().optional(),
        status: z.enum(["ACTIVE", "OUT_OF_STOCK"]).optional(),
        categoryId: z
            .string()
            .regex(objectIdRegex, "Invalid categoryId")
            .optional(),
        page: z.coerce.number().int().min(1).optional(),
        limit: z.coerce.number().int().min(1).max(100).optional(),
    }),
});
const objectIdParamSchema = z.object({
    params: z.object({
        id: z.string().regex(objectIdRegex, "Invalid id"),
    }),
});
export const ProductValidation = {
    createProductSchema,
    updateProductSchema,
    restockProductSchema,
    productQuerySchema,
    objectIdParamSchema,
};
