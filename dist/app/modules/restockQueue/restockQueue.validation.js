import { z } from "zod";
const objectIdRegex = /^[a-f\d]{24}$/i;
const listRestockQueueSchema = z.object({
    query: z.object({
        status: z.enum(["OPEN", "CLOSED"]).optional(),
        priority: z.enum(["HIGH", "MEDIUM", "LOW"]).optional(),
        page: z.coerce.number().int().min(1).optional(),
        limit: z.coerce.number().int().min(1).max(100).optional(),
    }),
});
const objectIdParamSchema = z.object({
    params: z.object({
        id: z.string().regex(objectIdRegex, "Invalid id"),
    }),
});
const restockFromQueueSchema = z.object({
    body: z.object({
        restockQuantity: z.coerce.number().int().min(1),
        note: z.string().trim().max(250).optional(),
    }),
});
export const RestockQueueValidation = {
    listRestockQueueSchema,
    objectIdParamSchema,
    restockFromQueueSchema,
};
