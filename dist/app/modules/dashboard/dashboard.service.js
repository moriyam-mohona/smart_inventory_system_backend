import prisma from "../../../lib/prisma.js";
const getDashboardSummary = async () => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    const [totalOrdersToday, pendingOrders, completedOrders, deliveredRevenue, productSummary, allProductsForLowStock,] = await Promise.all([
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
                    in: ["PENDING", "CONFIRMED", "SHIPPED"],
                },
            },
        }),
        prisma.order.count({
            where: {
                status: "DELIVERED",
            },
        }),
        prisma.product.findMany({
            select: {
                stockQuantity: true,
                minStockThreshold: true,
                status: true,
            },
        }),
        prisma.order.aggregate({
            where: {
                status: "DELIVERED",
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
    const lowStockItemsCount = allProductsForLowStock.filter((product) => product.status === "OUT_OF_STOCK" ||
        product.stockQuantity < product.minStockThreshold).length;
    const formattedProductSummary = productSummary.map((product) => ({
        id: product.id,
        name: product.name,
        category: product.category?.name,
        stockQuantity: product.stockQuantity,
        status: product.stockQuantity <= product.minStockThreshold ? "LOW_STOCK" : "OK",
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
