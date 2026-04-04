import prisma from "../../../lib/prisma.js";
// Helper function to get date ranges
const getDateRange = (period) => {
    const now = new Date();
    let startDate;
    switch (period) {
        case "today":
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
        case "week":
            startDate = new Date(now);
            startDate.setDate(now.getDate() - now.getDay());
            break;
        case "month":
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
        case "year":
            startDate = new Date(now.getFullYear(), 0, 1);
            break;
    }
    return { startDate, endDate: now };
};
// ============ ADMIN ANALYTICS ============
const getAdminSummary = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    // Get current period metrics
    const [totalOrdersThisMonth, pendingOrdersCount, completedOrdersCount, revenueData, activeProductsCount,] = await Promise.all([
        prisma.order.count({
            where: {
                createdAt: { gte: startDate, lte: endDate },
            },
        }),
        prisma.order.count({
            where: {
                status: { in: ["PENDING", "CONFIRMED", "SHIPPED"] },
            },
        }),
        prisma.order.count({
            where: {
                status: "DELIVERED",
                createdAt: { gte: startDate, lte: endDate },
            },
        }),
        prisma.order.aggregate({
            where: {
                status: "DELIVERED",
                createdAt: { gte: startDate, lte: endDate },
            },
            _sum: { totalPrice: true },
        }),
        prisma.product.count({
            where: { status: "ACTIVE" },
        }),
    ]);
    // Get previous period for growth calculation
    const previousPeriodStart = new Date(startDate);
    previousPeriodStart.setMonth(startDate.getMonth() - 1);
    const previousRevenueData = await prisma.order.aggregate({
        where: {
            status: "DELIVERED",
            createdAt: {
                gte: previousPeriodStart,
                lt: startDate,
            },
        },
        _sum: { totalPrice: true },
    });
    const currentRevenue = revenueData._sum.totalPrice || 0;
    const previousRevenue = previousRevenueData._sum.totalPrice || 0;
    const monthOverMonthGrowth = previousRevenue > 0
        ? ((currentRevenue - previousRevenue) / previousRevenue) * 100
        : previousRevenue === 0 && currentRevenue > 0
            ? 100
            : 0;
    return {
        totalOrdersThisMonth,
        pendingOrders: pendingOrdersCount,
        completedOrders: completedOrdersCount,
        totalRevenueThisMonth: currentRevenue,
        monthOverMonthGrowth: Math.round(monthOverMonthGrowth * 100) / 100,
        activeProducts: activeProductsCount,
    };
};
const getAdminOrderMetrics = async () => {
    const [totalOrders, ordersByStatus, averageOrderValue, customerOrders] = await Promise.all([
        prisma.order.count(),
        prisma.order.groupBy({
            by: ["status"],
            _count: true,
        }),
        prisma.order.aggregate({
            _avg: { totalPrice: true },
        }),
        prisma.order.findMany({
            where: {
                createdById: {
                    not: null,
                },
            },
            select: {
                createdById: true,
            },
        }),
    ]);
    const statusCounts = {
        pending: 0,
        confirmed: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0,
    };
    ordersByStatus.forEach((item) => {
        const status = item.status.toLowerCase();
        if (status in statusCounts) {
            statusCounts[status] = item._count;
        }
    });
    return {
        totalOrders,
        byStatus: statusCounts,
        averageOrderValue: Math.round((averageOrderValue._avg.totalPrice || 0) * 100) / 100,
        totalCustomers: new Set(customerOrders
            .map((order) => order.createdById)
            .filter((createdById) => Boolean(createdById))).size,
    };
};
const getStockLifecycle = async () => {
    const allProducts = await prisma.product.findMany({
        select: {
            id: true,
            name: true,
            stockQuantity: true,
            minStockThreshold: true,
            status: true,
            category: { select: { id: true, name: true } },
        },
    });
    const activeProducts = allProducts.filter((p) => p.status === "ACTIVE");
    const outOfStockProducts = allProducts.filter((p) => p.stockQuantity === 0).length;
    const lowStockProducts = allProducts.filter((p) => p.status === "ACTIVE" &&
        p.stockQuantity > 0 &&
        p.stockQuantity < p.minStockThreshold);
    return {
        totalProducts: allProducts.length,
        activeProducts: activeProducts.length,
        outOfStockProducts,
        lowStockWarnings: lowStockProducts.length,
        productsNeedingRestock: lowStockProducts.map((p) => ({
            id: p.id,
            name: p.name,
            category: p.category,
            stockQuantity: p.stockQuantity,
            minStockThreshold: p.minStockThreshold,
            price: 0, // Will be fetched if needed
            status: p.status,
        })),
    };
};
const getFulfillmentStatus = async () => {
    const [pendingAuthCount, processingCount, completedCount, fulfilledCount, cancelledCount, totalOrders,] = await Promise.all([
        prisma.order.count({ where: { status: "PENDING" } }),
        prisma.order.count({
            where: { status: { in: ["CONFIRMED", "SHIPPED"] } },
        }),
        prisma.order.count({ where: { status: "DELIVERED" } }),
        prisma.order.count({ where: { status: "DELIVERED" } }),
        prisma.order.count({ where: { status: "CANCELLED" } }),
        prisma.order.count(),
    ]);
    return {
        pendingAuthorization: pendingAuthCount,
        processingOrders: processingCount,
        completedOrders: completedCount,
        fulfilledOrders: fulfilledCount,
        cancellationRate: totalOrders > 0
            ? Math.round((cancelledCount / totalOrders) * 10000) / 100
            : 0,
    };
};
const getRevenueAnalytics = async (period) => {
    const { startDate, endDate } = getDateRange(period);
    const [revenueData, todayRevenue, deliveredItems] = await Promise.all([
        prisma.order.aggregate({
            where: {
                status: "DELIVERED",
                createdAt: { gte: startDate, lte: endDate },
            },
            _sum: { totalPrice: true },
        }),
        prisma.order.aggregate({
            where: {
                status: "DELIVERED",
                createdAt: {
                    gte: new Date(new Date().setHours(0, 0, 0, 0)),
                    lte: new Date(new Date().setHours(23, 59, 59, 999)),
                },
            },
            _sum: { totalPrice: true },
        }),
        prisma.orderItem.findMany({
            where: { order: { status: "DELIVERED" } },
            include: {
                product: { include: { category: true } },
                order: true,
            },
        }),
    ]);
    const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const productMap = new Map();
    const categoryMap = new Map();
    deliveredItems.forEach((item) => {
        const productId = item.productId;
        const productName = item.product?.name || "Unknown";
        const categoryId = item.product?.category?.id || "unknown";
        const categoryName = item.product?.category?.name || "Unknown";
        if (!productMap.has(productId)) {
            productMap.set(productId, {
                productId,
                productName,
                category: categoryName,
                totalSales: 0,
                unitsSold: 0,
                totalRevenue: 0,
            });
        }
        if (!categoryMap.has(categoryId)) {
            categoryMap.set(categoryId, {
                categoryId,
                categoryName,
                totalRevenue: 0,
                orderIds: new Set(),
                unitsSold: 0,
            });
        }
        const quantity = item.quantity || 0;
        const lineTotal = item.lineTotal || item.unitPrice * quantity || 0;
        const productEntry = productMap.get(productId);
        if (productEntry) {
            productEntry.totalSales += quantity;
            productEntry.unitsSold += quantity;
            productEntry.totalRevenue += lineTotal;
        }
        const categoryEntry = categoryMap.get(categoryId);
        if (categoryEntry) {
            categoryEntry.totalRevenue += lineTotal;
            categoryEntry.orderIds.add(item.orderId);
            categoryEntry.unitsSold += quantity;
        }
    });
    const topProducts = Array.from(productMap.values())
        .sort((a, b) => b.totalRevenue - a.totalRevenue)
        .slice(0, 5)
        .map((product) => ({
        ...product,
        totalRevenue: Math.round(product.totalRevenue * 100) / 100,
    }));
    const categoryRevenueArray = Array.from(categoryMap.values()).map((cat) => ({
        categoryId: cat.categoryId,
        categoryName: cat.categoryName,
        totalRevenue: Math.round(cat.totalRevenue * 100) / 100,
        orderCount: cat.orderIds.size,
        unitsSold: cat.unitsSold,
    }));
    return {
        totalRevenueThisMonth: Math.round((revenueData._sum.totalPrice || 0) * 100) / 100,
        revenueToday: Math.round((todayRevenue._sum.totalPrice || 0) * 100) / 100,
        averageDailyRevenue: Math.round(((revenueData._sum.totalPrice || 0) / daysDiff) * 100) / 100,
        topSellingProducts: topProducts,
        categoryRevenue: categoryRevenueArray,
    };
};
const getProductPerformance = async () => {
    const products = await prisma.product.findMany({
        include: { category: true },
    });
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const performance = await Promise.all(products.map(async (product) => {
        const orderItems = await prisma.orderItem.findMany({
            where: {
                productId: product.id,
                order: {
                    status: "DELIVERED",
                    createdAt: { gte: monthStart },
                },
            },
        });
        const unitsSold = orderItems.reduce((sum, item) => sum + item.quantity, 0);
        return {
            productId: product.id,
            productName: product.name,
            category: product.category?.name || "Unknown",
            stockQuantity: product.stockQuantity,
            minStockThreshold: product.minStockThreshold,
            status: product.stockQuantity === 0
                ? "OUT_OF_STOCK"
                : product.stockQuantity < product.minStockThreshold
                    ? "LOW_STOCK"
                    : "OK",
            unitsSoldThisMonth: unitsSold,
            turnoverRate: product.stockQuantity > 0
                ? Math.round((unitsSold / product.stockQuantity) * 10000) / 100
                : 0,
            lastRestocked: product.updatedAt,
        };
    }));
    return performance.sort((a, b) => b.unitsSoldThisMonth - a.unitsSoldThisMonth);
};
const getRestockAnalytics = async () => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [queueItems, highPriorityItems, restockActivities] = await Promise.all([
        prisma.restockQueue.count({ where: { status: "OPEN" } }),
        prisma.restockQueue.count({
            where: { status: "OPEN", priority: "HIGH" },
        }),
        prisma.activityLog.findMany({
            where: {
                action: { in: ["RESTOCK_QUEUE_ADDED", "RESTOCK_QUEUE_REMOVED"] },
                createdAt: { gte: monthStart },
            },
            orderBy: { createdAt: "asc" },
        }),
    ]);
    // Calculate average restock time
    const allQueueItems = await prisma.restockQueue.findMany({
        where: { status: "CLOSED" },
        orderBy: { updatedAt: "desc" },
        take: 10,
    });
    let totalRestockTime = 0;
    let restockCount = 0;
    allQueueItems.forEach((item) => {
        const timeInQueue = item.updatedAt.getTime() - item.createdAt.getTime();
        totalRestockTime += timeInQueue;
        restockCount++;
    });
    const averageRestockTime = restockCount > 0
        ? Math.round(totalRestockTime / restockCount / (1000 * 60 * 60))
        : 0;
    // Build restock trend
    const trendMap = new Map();
    restockActivities.forEach((activity) => {
        const date = new Date(activity.createdAt).toISOString().split("T")[0];
        if (!trendMap.has(date)) {
            trendMap.set(date, { itemsAdded: 0, itemsCompleted: 0 });
        }
        const trend = trendMap.get(date);
        if (activity.action === "RESTOCK_QUEUE_ADDED") {
            trend.itemsAdded++;
        }
        else {
            trend.itemsCompleted++;
        }
    });
    const restockTrend = Array.from(trendMap.entries()).map(([date, data]) => ({
        date: new Date(date),
        itemsAdded: data.itemsAdded,
        itemsCompleted: data.itemsCompleted,
    }));
    return {
        itemsInRestockQueue: queueItems,
        highPriorityItems,
        totalRestockedThisMonth: restockActivities.filter((a) => a.action === "RESTOCK_QUEUE_REMOVED").length,
        averageRestockTime,
        restockTrend,
    };
};
export const getAdminDashboard = async (period = "month") => {
    const [summary, orderMetrics, stockLifecycle, fulfillmentStatus, revenueAnalytics, productPerformance, restockAnalytics,] = await Promise.all([
        getAdminSummary(period),
        getAdminOrderMetrics(),
        getStockLifecycle(),
        getFulfillmentStatus(),
        getRevenueAnalytics(period),
        getProductPerformance(),
        getRestockAnalytics(),
    ]);
    return {
        summary,
        orderMetrics,
        stockLifecycle,
        fulfillmentStatus,
        revenueAnalytics,
        productPerformance,
        restockAnalytics,
    };
};
// ============ MANAGER ANALYTICS ============
const getManagerSummary = async (userId) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const [ordersCreatedToday, pendingOrders, completedOrders, revenueToday, lowStockCount,] = await Promise.all([
        prisma.order.count({
            where: { createdAt: { gte: today, lt: tomorrow } },
        }),
        prisma.order.count({
            where: {
                status: { in: ["PENDING", "CONFIRMED", "SHIPPED"] },
            },
        }),
        prisma.order.count({
            where: {
                status: "DELIVERED",
                createdAt: { gte: today, lt: tomorrow },
            },
        }),
        prisma.order.aggregate({
            where: {
                status: "DELIVERED",
                createdAt: { gte: today, lt: tomorrow },
            },
            _sum: { totalPrice: true },
        }),
        prisma.restockQueue.count({
            where: { status: "OPEN", priority: { in: ["HIGH", "MEDIUM"] } },
        }),
    ]);
    return {
        totalOrdersToday: ordersCreatedToday,
        pendingOrdersForManager: pendingOrders,
        completedOrdersToday: completedOrders,
        revenueToday: Math.round((revenueToday._sum.totalPrice || 0) * 100) / 100,
        lowStockAlert: lowStockCount,
    };
};
const getManagerTodayMetrics = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const [created, confirmed, shipped, delivered] = await Promise.all([
        prisma.order.count({
            where: { createdAt: { gte: today, lt: tomorrow } },
        }),
        prisma.order.count({
            where: {
                status: "CONFIRMED",
                createdAt: { gte: today, lt: tomorrow },
            },
        }),
        prisma.order.count({
            where: {
                status: "SHIPPED",
                createdAt: { gte: today, lt: tomorrow },
            },
        }),
        prisma.order.count({
            where: {
                status: "DELIVERED",
                createdAt: { gte: today, lt: tomorrow },
            },
        }),
    ]);
    return {
        ordersCreated: created,
        ordersConfirmed: confirmed,
        ordersShipped: shipped,
        ordersDelivered: delivered,
    };
};
const getManagerOrderOverview = async () => {
    const [pending, confirmed, shipped, delivered] = await Promise.all([
        prisma.order.count({ where: { status: "PENDING" } }),
        prisma.order.count({ where: { status: "CONFIRMED" } }),
        prisma.order.count({ where: { status: "SHIPPED" } }),
        prisma.order.count({ where: { status: "DELIVERED" } }),
    ]);
    return {
        awaitingConfirmation: pending,
        awaitingShipment: confirmed,
        awaitingDelivery: shipped,
        delivered,
    };
};
const getManagerLowStockItems = async () => {
    const products = await prisma.product.findMany({
        where: {
            status: "ACTIVE",
            stockQuantity: {
                gt: 0,
            },
        },
        include: { category: true },
        orderBy: { stockQuantity: "asc" },
        take: 20,
    });
    return products
        .filter((p) => p.stockQuantity < p.minStockThreshold)
        .map((p) => ({
        productId: p.id,
        productName: p.name,
        category: p.category?.name || "Unknown",
        currentStock: p.stockQuantity,
        minStockThreshold: p.minStockThreshold,
        status: p.stockQuantity === 0
            ? "OUT_OF_STOCK"
            : p.stockQuantity < p.minStockThreshold
                ? "LOW_STOCK"
                : "OK",
    }));
};
const getManagerRevenueOverview = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const [revenueData, orderCountData] = await Promise.all([
        prisma.order.aggregate({
            where: {
                status: "DELIVERED",
                createdAt: { gte: today, lt: tomorrow },
            },
            _sum: { totalPrice: true },
            _avg: { totalPrice: true },
        }),
        prisma.order.count({
            where: {
                createdAt: { gte: today, lt: tomorrow },
            },
        }),
    ]);
    return {
        revenueToday: Math.round((revenueData._sum.totalPrice || 0) * 100) / 100,
        ordersValue: orderCountData,
        averageOrderValue: Math.round((revenueData._avg.totalPrice || 0) * 100) / 100,
    };
};
const getManagerRecentActivities = async (userId) => {
    const activities = await prisma.activityLog.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 10,
    });
    return activities.map((activity) => ({
        id: activity.id,
        action: activity.action,
        entityType: activity.entityType,
        entityId: activity.entityId,
        createdAt: activity.createdAt,
        details: activity.metadata || undefined,
    }));
};
export const getManagerDashboard = async (userId) => {
    const [summary, todayMetrics, orderOverview, lowStockItems, revenueOverview, recentActivities,] = await Promise.all([
        getManagerSummary(userId),
        getManagerTodayMetrics(),
        getManagerOrderOverview(),
        getManagerLowStockItems(),
        getManagerRevenueOverview(),
        getManagerRecentActivities(userId),
    ]);
    return {
        summary,
        todayMetrics,
        orderOverview,
        lowStockItems,
        revenueOverview,
        recentActivities,
    };
};
export const AnalyticsService = {
    getAdminDashboard,
    getManagerDashboard,
};
