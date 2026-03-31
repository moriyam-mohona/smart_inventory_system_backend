import { RestockPriority } from "./restockQueue.interface.js";
import prisma from "../../../lib/prisma.js";
import { createActivityLog } from "../activityLog/activityLog.utils.js";

const getPriority = (
  stockQuantity: number,
  threshold: number,
): RestockPriority => {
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

export const syncRestockQueue = async (
  productId: string,
  stockQuantity: number,
  minStockThreshold: number,
  userId?: string,
  note?: string,
) => {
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

  const closed = await prisma.restockQueue.update({
    where: { id: openItem.id },
    data: {
      status: "CLOSED",
      resolvedAt: new Date(),
      currentStock: stockQuantity,
      note: note || openItem.note,
    },
  });

  await createActivityLog({
    action: "RESTOCK_QUEUE_REMOVED",
    message: "Product removed from restock queue after restock",
    entityType: "RestockQueue",
    entityId: closed.id,
    userId,
    metadata: { productId, stockQuantity, minStockThreshold },
  });

  return closed;
};
