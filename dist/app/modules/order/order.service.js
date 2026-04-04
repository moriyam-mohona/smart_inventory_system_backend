import prisma from "../../../lib/prisma.js";
import ApiError from "../../../errors/apiError.js";
import { paginationHelpers } from "../../../utils/paginationHelpers.js";
import { createActivityLog } from "../activityLog/activityLog.utils.js";
import { syncRestockQueue } from "../restockQueue/restockQueue.helper.js";
const generateOrderNumber = () => {
    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return `ORD-${datePart}-${randomPart}`;
};
const validateNoDuplicateItems = (items) => {
    const seen = new Set();
    for (const item of items) {
        if (seen.has(item.productId)) {
            throw new ApiError(400, "This product is already added to the order.");
        }
        seen.add(item.productId);
    }
};
const createOrder = async (payload, userId) => {
    validateNoDuplicateItems(payload.items);
    const productIds = payload.items.map((item) => item.productId);
    const products = await prisma.product.findMany({
        where: {
            id: { in: productIds },
        },
    });
    if (products.length !== productIds.length) {
        throw new ApiError(404, "One or more products were not found");
    }
    const productMap = new Map(products.map((product) => [product.id, product]));
    const orderItems = payload.items.map((item) => {
        const product = productMap.get(item.productId);
        if (!product.isActive || product.status === "OUT_OF_STOCK") {
            throw new ApiError(400, "This product is currently unavailable.");
        }
        if (item.quantity > product.stockQuantity) {
            throw new ApiError(400, `Only ${product.stockQuantity} items available in stock for ${product.name}`);
        }
        const unitPrice = product.price;
        const lineTotal = unitPrice * item.quantity;
        return {
            productId: item.productId,
            quantity: item.quantity,
            unitPrice,
            lineTotal,
        };
    });
    const totalPrice = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const order = await prisma.$transaction(async (tx) => {
        const createdOrder = await tx.order.create({
            data: {
                orderNumber: generateOrderNumber(),
                customerName: payload.customerName,
                customerPhone: payload.customerPhone,
                customerAddress: payload.customerAddress,
                customerIdentity: payload.customerIdentity,
                status: "PENDING",
                totalPrice,
                createdById: userId,
                items: {
                    create: orderItems,
                },
            },
            include: {
                items: true,
            },
        });
        for (const item of orderItems) {
            const currentProduct = productMap.get(item.productId);
            const nextStock = currentProduct.stockQuantity - item.quantity;
            await tx.product.update({
                where: { id: item.productId },
                data: {
                    stockQuantity: nextStock,
                    status: nextStock <= 0 ? "OUT_OF_STOCK" : "ACTIVE",
                },
            });
        }
        return createdOrder;
    });
    const updatedProducts = await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, stockQuantity: true, minStockThreshold: true },
    });
    await Promise.all(updatedProducts.map((item) => syncRestockQueue(item.id, item.stockQuantity, item.minStockThreshold, userId)));
    await createActivityLog({
        action: "ORDER_CREATED",
        message: `Order ${order.orderNumber} created`,
        entityType: "Order",
        entityId: order.id,
        userId,
    });
    return prisma.order.findUnique({
        where: { id: order.id },
        include: {
            items: {
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                            price: true,
                        },
                    },
                },
            },
        },
    });
};
const getOrders = async (filters) => {
    const { page, limit, skip } = paginationHelpers.calculatePagination({
        page: filters.page,
        limit: filters.limit,
    });
    const where = {};
    if (filters.status) {
        where.status = filters.status;
    }
    if (filters.date) {
        const date = new Date(filters.date);
        const start = new Date(date);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date);
        end.setHours(23, 59, 59, 999);
        where.createdAt = {
            gte: start,
            lte: end,
        };
    }
    const [data, total] = await Promise.all([
        prisma.order.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
            include: {
                items: {
                    include: {
                        product: {
                            select: {
                                id: true,
                                name: true,
                                price: true,
                            },
                        },
                    },
                },
            },
        }),
        prisma.order.count({ where }),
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
const getOrderDetails = async (orderId) => {
    const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
            createdBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    isActive: true,
                    isDeleted: true,
                    isApproved: true,
                    createdAt: true,
                },
            },
            items: {
                orderBy: {
                    createdAt: "asc",
                },
                include: {
                    product: {
                        include: {
                            category: {
                                select: {
                                    id: true,
                                    name: true,
                                    isActive: true,
                                },
                            },
                            createdBy: {
                                select: {
                                    id: true,
                                    name: true,
                                    email: true,
                                    role: true,
                                },
                            },
                        },
                    },
                },
            },
        },
    });
    if (!order) {
        throw new ApiError(404, "Order not found");
    }
    const activityLogs = await prisma.activityLog.findMany({
        where: {
            entityType: "Order",
            entityId: orderId,
        },
        orderBy: {
            createdAt: "asc",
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
    const timelineFromLogs = activityLogs.map((log) => ({
        action: log.action,
        message: log.message,
        timestamp: log.createdAt,
        actor: log.user
            ? {
                id: log.user.id,
                name: log.user.name,
                email: log.user.email,
                role: log.user.role,
            }
            : null,
        source: "ACTIVITY_LOG",
    }));
    const timeline = [...timelineFromLogs];
    if (!timeline.some((entry) => entry.action === "ORDER_CREATED")) {
        timeline.push({
            action: "ORDER_CREATED",
            message: `Order ${order.orderNumber} created`,
            timestamp: order.createdAt,
            actor: order.createdBy
                ? {
                    id: order.createdBy.id,
                    name: order.createdBy.name,
                    email: order.createdBy.email,
                    role: order.createdBy.role,
                }
                : null,
            source: "SYSTEM",
        });
    }
    if (order.cancelledAt &&
        !timeline.some((entry) => entry.action === "ORDER_CANCELLED")) {
        timeline.push({
            action: "ORDER_CANCELLED",
            message: `Order ${order.orderNumber} cancelled`,
            timestamp: order.cancelledAt,
            actor: null,
            source: "SYSTEM",
        });
    }
    if (order.deliveredAt &&
        !timeline.some((entry) => entry.action === "ORDER_STATUS_UPDATED" &&
            entry.message.includes("DELIVERED"))) {
        timeline.push({
            action: "ORDER_STATUS_UPDATED",
            message: `Order ${order.orderNumber} marked as DELIVERED`,
            timestamp: order.deliveredAt,
            actor: null,
            source: "SYSTEM",
        });
    }
    timeline.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    return {
        order: {
            id: order.id,
            orderNumber: order.orderNumber,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            customerAddress: order.customerAddress,
            customerIdentity: order.customerIdentity,
            status: order.status,
            totalPrice: order.totalPrice,
            createdAt: order.createdAt,
            updatedAt: order.updatedAt,
            cancelledAt: order.cancelledAt,
            deliveredAt: order.deliveredAt,
        },
        manager: order.createdBy,
        items: order.items,
        timeHistory: {
            orderTimestamps: {
                createdAt: order.createdAt,
                updatedAt: order.updatedAt,
                cancelledAt: order.cancelledAt,
                deliveredAt: order.deliveredAt,
            },
            timeline,
            activityLogs,
        },
    };
};
const updateOrderStatus = async (orderId, payload, userId) => {
    if (payload.status === "CANCELLED") {
        return cancelOrder(orderId, userId);
    }
    const existing = await prisma.order.findUnique({ where: { id: orderId } });
    if (!existing) {
        throw new ApiError(404, "Order not found");
    }
    const updated = await prisma.order.update({
        where: { id: orderId },
        data: {
            status: payload.status,
            deliveredAt: payload.status === "DELIVERED" ? new Date() : existing.deliveredAt,
        },
        include: {
            items: {
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                            price: true,
                        },
                    },
                },
            },
        },
    });
    await createActivityLog({
        action: "ORDER_STATUS_UPDATED",
        message: `Order ${updated.orderNumber} marked as ${updated.status}`,
        entityType: "Order",
        entityId: updated.id,
        userId,
    });
    return updated;
};
const cancelOrder = async (orderId, userId) => {
    const existing = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
            items: true,
        },
    });
    if (!existing) {
        throw new ApiError(404, "Order not found");
    }
    if (existing.status === "CANCELLED") {
        throw new ApiError(400, "Order is already cancelled");
    }
    const productIds = existing.items.map((item) => item.productId);
    await prisma.$transaction(async (tx) => {
        await tx.order.update({
            where: { id: orderId },
            data: {
                status: "CANCELLED",
                cancelledAt: new Date(),
            },
        });
        for (const item of existing.items) {
            const product = await tx.product.findUnique({
                where: { id: item.productId },
            });
            if (!product) {
                continue;
            }
            const nextStock = product.stockQuantity + item.quantity;
            await tx.product.update({
                where: { id: product.id },
                data: {
                    stockQuantity: nextStock,
                    status: nextStock <= 0 ? "OUT_OF_STOCK" : "ACTIVE",
                },
            });
        }
    });
    const updatedProducts = await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: { id: true, stockQuantity: true, minStockThreshold: true },
    });
    await Promise.all(updatedProducts.map((item) => syncRestockQueue(item.id, item.stockQuantity, item.minStockThreshold, userId)));
    const cancelled = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
            items: {
                include: {
                    product: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            },
        },
    });
    await createActivityLog({
        action: "ORDER_CANCELLED",
        message: `Order ${cancelled?.orderNumber || orderId} cancelled`,
        entityType: "Order",
        entityId: orderId,
        userId,
    });
    return cancelled;
};
export const OrderService = {
    createOrder,
    getOrders,
    getOrderDetails,
    updateOrderStatus,
    cancelOrder,
};
