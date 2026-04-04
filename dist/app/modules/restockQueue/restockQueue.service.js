import prisma from "../../../lib/prisma.js";
import { paginationHelpers } from "../../../utils/paginationHelpers.js";
import ApiError from "../../../errors/apiError.js";
import { createActivityLog } from "../activityLog/activityLog.utils.js";
import { syncRestockQueue } from "./restockQueue.helper.js";
const listRestockQueue = async (filters) => {
    const { page, limit, skip } = paginationHelpers.calculatePagination({
        page: filters.page,
        limit: filters.limit,
        sortBy: "currentStock",
        sortOrder: "asc",
    });
    const where = {};
    where.status = filters.status || "OPEN";
    if (filters.priority) {
        where.priority = filters.priority;
    }
    const [data, total] = await Promise.all([
        prisma.restockQueue.findMany({
            where,
            skip,
            take: limit,
            orderBy: [{ currentStock: "asc" }, { createdAt: "asc" }],
            include: {
                product: {
                    include: {
                        category: true,
                    },
                },
            },
        }),
        prisma.restockQueue.count({ where }),
    ]);
    return {
        meta: {
            page,
            limit,
            total,
        },
        data,
    };
};
const resolveRestockQueueItem = async (id, userId) => {
    const existing = await prisma.restockQueue.findUnique({
        where: { id },
    });
    if (!existing) {
        throw new ApiError(404, "Restock queue item not found");
    }
    if (existing.status === "CLOSED") {
        return existing;
    }
    const updated = await prisma.restockQueue.update({
        where: { id },
        data: {
            status: "CLOSED",
            resolvedAt: new Date(),
        },
    });
    await createActivityLog({
        action: "RESTOCK_QUEUE_REMOVED",
        message: "Restock queue item manually removed",
        entityType: "RestockQueue",
        entityId: updated.id,
        userId,
    });
    return updated;
};
const restockFromQueueItem = async (id, payload, userId) => {
    const queueItem = await prisma.restockQueue.findUnique({
        where: { id },
        include: {
            product: true,
        },
    });
    if (!queueItem) {
        throw new ApiError(404, "Restock queue item not found");
    }
    if (queueItem.status === "CLOSED") {
        throw new ApiError(400, "Restock queue item is already closed");
    }
    const nextStock = queueItem.product.stockQuantity + payload.restockQuantity;
    const updatedProduct = await prisma.product.update({
        where: { id: queueItem.productId },
        data: {
            stockQuantity: nextStock,
            status: nextStock <= 0 ? "OUT_OF_STOCK" : "ACTIVE",
        },
        include: {
            category: true,
        },
    });
    await syncRestockQueue(updatedProduct.id, updatedProduct.stockQuantity, updatedProduct.minStockThreshold, userId, payload.note);
    await createActivityLog({
        action: "STOCK_UPDATED",
        message: `Stock updated from restock queue for \"${updatedProduct.name}\"`,
        entityType: "Product",
        entityId: updatedProduct.id,
        userId,
        metadata: {
            queueItemId: queueItem.id,
            previousStock: queueItem.product.stockQuantity,
            restockQuantity: payload.restockQuantity,
            currentStock: updatedProduct.stockQuantity,
            minStockThreshold: updatedProduct.minStockThreshold,
        },
    });
    return {
        product: updatedProduct,
        removedFromQueue: updatedProduct.stockQuantity >= updatedProduct.minStockThreshold,
        restockQuantity: payload.restockQuantity,
    };
};
export const RestockQueueService = {
    listRestockQueue,
    resolveRestockQueueItem,
    restockFromQueueItem,
};
