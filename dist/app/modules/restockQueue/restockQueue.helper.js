import prisma from "../../../lib/prisma.js";
import { createActivityLog } from "../activityLog/activityLog.utils.js";
const getPriority = (stockQuantity, threshold) => {
    if (stockQuantity <= 0) {
        return "HIGH";
    }
    const ratio = stockQuantity / Math.max(threshold, 1);
    if (ratio <= 0.3) {
        return "HIGH";
    }
    if (ratio <= 0.7) {
        return "MEDIUM";
    }
    return "LOW";
};
export const syncRestockQueue = async (productId, stockQuantity, minStockThreshold, userId, note) => {
    const openItem = await prisma.restockQueue.findFirst({
        where: {
            productId,
            status: "OPEN",
        },
    });
    if (stockQuantity < minStockThreshold) {
        const priority = getPriority(stockQuantity, minStockThreshold);
        if (openItem) {
            return prisma.restockQueue.update({
                where: { id: openItem.id },
                data: {
                    currentStock: stockQuantity,
                    minStockThreshold,
                    priority,
                    note: note || openItem.note,
                },
            });
        }
        const created = await prisma.restockQueue.create({
            data: {
                productId,
                currentStock: stockQuantity,
                minStockThreshold,
                priority,
                status: "OPEN",
                note,
            },
        });
        await createActivityLog({
            action: "RESTOCK_QUEUE_ADDED",
            message: "Product added to restock queue",
            entityType: "RestockQueue",
            entityId: created.id,
            userId,
            metadata: { productId, stockQuantity, minStockThreshold, priority },
        });
        return created;
    }
    if (!openItem) {
        return null;
    }
    await prisma.restockQueue.delete({
        where: { id: openItem.id },
    });
    await createActivityLog({
        action: "RESTOCK_QUEUE_REMOVED",
        message: "Product removed from restock queue after restock",
        entityType: "RestockQueue",
        entityId: openItem.id,
        userId,
        metadata: { productId, stockQuantity, minStockThreshold },
    });
    return null;
};
