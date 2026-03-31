import { OrderStatus, ProductStatus } from "../../../lib/prismaTypes.js";
import prisma from "../../../lib/prisma.js";

const getDashboardSummary = async () => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const [
    totalOrdersToday,
    pendingOrders,
    completedOrders,
    lowStockItemsCount,
    deliveredRevenue,
    productSummary,
  ] = await Promise.all([
    prisma.order.count({
      where: {
        createdAt: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
    }),
    prisma.order.count({
      where: {
        status: {
          in: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.SHIPPED],
        },
      },
    }),
    prisma.order.count({
      where: {
        status: OrderStatus.DELIVERED,
      },
    }),
    prisma.product.count({
      where: {
        OR: [
          {
            status: ProductStatus.OUT_OF_STOCK,
          },
          {
            stockQuantity: {
              lt: 5,
            },
          },
        ],
      },
    }),
    prisma.order.aggregate({
      where: {
        status: OrderStatus.DELIVERED,
        createdAt: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
      _sum: {
        totalPrice: true,
      },
    }),
    prisma.product.findMany({
      take: 10,
      orderBy: [{ stockQuantity: "asc" }, { updatedAt: "desc" }],
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
  ]);

  const formattedProductSummary = productSummary.map((product) => ({
    id: product.id,
    name: product.name,
    category: product.category?.name,
    stockQuantity: product.stockQuantity,
    status:
      product.stockQuantity <= product.minStockThreshold ? "LOW_STOCK" : "OK",
  }));

  return {
    totalOrdersToday,
    pendingOrders,
    completedOrders,
    lowStockItemsCount,
    revenueToday: deliveredRevenue._sum.totalPrice || 0,
    productSummary: formattedProductSummary,
  };
};

export const DashboardService = {
  getDashboardSummary,
};
