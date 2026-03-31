import prisma from "../../../lib/prisma.js";

type IActivityLogPayload = {
  action: string;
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
