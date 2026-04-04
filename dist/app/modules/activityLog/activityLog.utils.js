import prisma from "../../../lib/prisma.js";
export const createActivityLog = async (payload) => {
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
