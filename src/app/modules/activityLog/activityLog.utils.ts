import prisma from "../../../lib/prisma.js";
import type { ActivityAction } from "@prisma/client";

type IActivityLogPayload = {
  action: ActivityAction;
  message: string;
  entityType: string;
  entityId?: string;
  userId?: string;
  metadata?: Record<string, unknown>;
};

export const createActivityLog = async (payload: IActivityLogPayload) => {
  await prisma.activityLog.create({
    data: {
      action: payload.action,
      message: payload.message,
      entityType: payload.entityType,
      entityId: payload.entityId,
      userId: payload.userId,
      metadata: payload.metadata,
    },
  });
};
