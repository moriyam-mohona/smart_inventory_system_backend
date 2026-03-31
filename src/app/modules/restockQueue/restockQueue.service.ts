import { ActivityAction, RestockQueueStatus } from "../../../lib/prismaTypes.js";
import prisma from "../../../lib/prisma.js";
import { paginationHelpers } from "../../../utils/paginationHelpers.js";
import ApiError from "../../../errors/apiError.js";
import { createActivityLog } from "../activityLog/activityLog.utils.js";
import { IRestockQueueFilters } from "./restockQueue.interface.js";

const listRestockQueue = async (filters: IRestockQueueFilters) => {
  const { page, limit, skip } = paginationHelpers.calculatePagination({
    page: filters.page,
    limit: filters.limit,
    sortBy: "currentStock",
    sortOrder: "asc",
  });

  const where: Record<string, unknown> = {};
  if (filters.status) {
    where.status = filters.status;
  }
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

const resolveRestockQueueItem = async (id: string, userId: string) => {
  const existing = await prisma.restockQueue.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new ApiError(404, "Restock queue item not found");
  }

  if (existing.status === RestockQueueStatus.CLOSED) {
    return existing;
  }

  const updated = await prisma.restockQueue.update({
    where: { id },
    data: {
      status: RestockQueueStatus.CLOSED,
      resolvedAt: new Date(),
    },
  });

  await createActivityLog({
    action: ActivityAction.RESTOCK_QUEUE_REMOVED,
    message: "Restock queue item manually removed",
    entityType: "RestockQueue",
    entityId: updated.id,
    userId,
  });

  return updated;
};

export const RestockQueueService = {
  listRestockQueue,
  resolveRestockQueueItem,
};
