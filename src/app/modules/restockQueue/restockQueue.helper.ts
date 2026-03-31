import {
  ActivityAction,
  RestockPriority,
  RestockQueueStatus,
} from "../../../lib/prismaTypes.js";
import prisma from "../../../lib/prisma.js";
import { createActivityLog } from "../activityLog/activityLog.utils.js";

const getPriority = (
  stockQuantity: number,
  threshold: number,
): RestockPriority => {
  if (stockQuantity <= 0) {
    return RestockPriority.HIGH;
  }

  const ratio = stockQuantity / Math.max(threshold, 1);

  if (ratio <= 0.3) {
    return RestockPriority.HIGH;
  }

  if (ratio <= 0.7) {
    return RestockPriority.MEDIUM;
  }

  return RestockPriority.LOW;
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
      status: RestockQueueStatus.OPEN,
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
        status: RestockQueueStatus.OPEN,
        note,
      },
    });

    await createActivityLog({
      action: ActivityAction.RESTOCK_QUEUE_ADDED,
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
      status: RestockQueueStatus.CLOSED,
      resolvedAt: new Date(),
      currentStock: stockQuantity,
      note: note || openItem.note,
    },
  });

  await createActivityLog({
    action: ActivityAction.RESTOCK_QUEUE_REMOVED,
    message: "Product removed from restock queue after restock",
    entityType: "RestockQueue",
    entityId: closed.id,
    userId,
    metadata: { productId, stockQuantity, minStockThreshold },
  });

  return closed;
};
