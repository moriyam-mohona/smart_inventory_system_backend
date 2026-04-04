import { z } from "zod";
const objectIdRegex = /^[a-f\d]{24}$/i;
const createOrderSchema = z.object({
    body: z.object({
        customerName: z.string().trim().min(2).max(120),
        customerPhone: z.string().trim().min(6).max(30).optional(),
        customerAddress: z.string().trim().min(5).max(255).optional(),
        customerIdentity: z.string().trim().min(3).max(80).optional(),
        items: z
            .array(z.object({
            productId: z.string().regex(objectIdRegex, "Invalid productId"),
            quantity: z.coerce.number().int().min(1),
        }))
            .min(1, "At least one product is required"),
    }),
});
const updateOrderStatusSchema = z.object({
    body: z.object({
        status: z.enum([
            "PENDING",
            "CONFIRMED",
            "SHIPPED",
            "DELIVERED",
            "CANCELLED",
        ]),
    }),
});
const orderQuerySchema = z.object({
    query: z.object({
        status: z
            .enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"])
            .optional(),
        date: z.string().optional(),
        page: z.coerce.number().int().min(1).optional(),
        limit: z.coerce.number().int().min(1).max(100).optional(),
    }),
});
const objectIdParamSchema = z.object({
    params: z.object({
        id: z.string().regex(objectIdRegex, "Invalid id"),
    }),
});
export const OrderValidation = {
    createOrderSchema,
    updateOrderStatusSchema,
    orderQuerySchema,
    objectIdParamSchema,
};
