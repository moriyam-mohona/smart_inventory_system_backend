import prisma from "../../../lib/prisma.js";

const getRecentActivities = async (limit = 10) => {
  const take = Math.min(Math.max(limit, 1), 25);

  return prisma.activityLog.findMany({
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
