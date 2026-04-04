import prisma from "../../../lib/prisma.js";
const getRecentActivities = async (limit = 10, currentUser) => {
    const take = Math.min(Math.max(limit, 1), 25);
    const where = {};
    if (currentUser?.role === "MANAGER") {
        where.userId = String(currentUser.userId);
    }
    return prisma.activityLog.findMany({
        where,
        take,
        orderBy: {
            createdAt: "desc",
        },
        include: {
            user: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                },
            },
        },
    });
};
export const ActivityLogService = {
    getRecentActivities,
};
