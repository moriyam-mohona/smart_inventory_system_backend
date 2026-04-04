import prisma from "../../../lib/prisma.js";
import ApiError from "../../../errors/apiError.js";
import { paginationHelpers } from "../../../utils/paginationHelpers.js";
import { createActivityLog } from "../activityLog/activityLog.utils.js";
import { syncRestockQueue } from "../restockQueue/restockQueue.helper.js";
const getProductById = async (id) => {
    const product = await prisma.product.findUnique({
        where: { id },
        include: {
            category: true,
            createdBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                },
            },
        },
    });
    if (!product) {
        throw new ApiError(404, "Product not found");
    }
    return product;
};
const createProduct = async (payload, userId) => {
    const category = await prisma.category.findUnique({
        where: { id: payload.categoryId },
        select: {
            id: true,
            isActive: true,
        },
    });
    if (!category) {
        throw new ApiError(404, "Category not found");
    }
    if (category.isActive === false) {
        throw new ApiError(400, "Cannot create product under a banned category");
    }
    const stockQuantity = payload.stockQuantity;
    const status = stockQuantity <= 0 ? "OUT_OF_STOCK" : payload.status || "ACTIVE";
    const product = await prisma.product.create({
        data: {
            name: payload.name.trim(),
            categoryId: payload.categoryId,
            price: payload.price,
            stockQuantity,
            minStockThreshold: payload.minStockThreshold,
            status,
            isActive: true,
            sku: payload.sku,
            createdById: userId,
        },
        include: {
            category: true,
        },
    });
    await syncRestockQueue(product.id, product.stockQuantity, product.minStockThreshold, userId);
    await createActivityLog({
        action: "PRODUCT_CREATED",
        message: `Product \"${product.name}\" created`,
        entityType: "Product",
        entityId: product.id,
        userId,
    });
    return product;
};
const getProducts = async (filters) => {
    const { page, limit, skip, sortBy, sortOrder } = paginationHelpers.calculatePagination({
        page: filters.page,
        limit: filters.limit,
    });
    const where = {};
    if (filters.searchTerm) {
        where.OR = [
            { name: { contains: filters.searchTerm } },
            { sku: { contains: filters.searchTerm } },
        ];
    }
    if (filters.status) {
        where.status = filters.status;
    }
    if (filters.categoryId) {
        where.categoryId = filters.categoryId;
    }
    const [data, total] = await Promise.all([
        prisma.product.findMany({
            where,
            skip,
            take: limit,
            orderBy: {
                [sortBy]: sortOrder,
            },
            include: {
                category: true,
            },
        }),
        prisma.product.count({ where }),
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
const updateProduct = async (id, payload, userId) => {
    const existing = await prisma.product.findUnique({
        where: { id },
    });
    if (!existing) {
        throw new ApiError(404, "Product not found");
    }
    if (payload.categoryId) {
        const category = await prisma.category.findUnique({
            where: { id: payload.categoryId },
            select: {
                id: true,
                isActive: true,
            },
        });
        if (!category) {
            throw new ApiError(404, "Category not found");
        }
        if (category.isActive === false) {
            throw new ApiError(400, "Cannot assign product to a banned category");
        }
    }
    const nextStock = payload.stockQuantity ?? existing.stockQuantity;
    const nextThreshold = payload.minStockThreshold ?? existing.minStockThreshold;
    let status = payload.status ?? existing.status;
    if (nextStock <= 0) {
        status = "OUT_OF_STOCK";
    }
    else if (status === "OUT_OF_STOCK" && payload.status === undefined) {
        status = "ACTIVE";
    }
    const updated = await prisma.product.update({
        where: { id },
        data: {
            ...payload,
            name: payload.name?.trim(),
            status,
            stockQuantity: nextStock,
            minStockThreshold: nextThreshold,
        },
        include: {
            category: true,
        },
    });
    await syncRestockQueue(id, nextStock, nextThreshold, userId);
    await createActivityLog({
        action: "PRODUCT_UPDATED",
        message: `Product \"${updated.name}\" updated`,
        entityType: "Product",
        entityId: updated.id,
        userId,
    });
    if (existing.status !== updated.status) {
        await createActivityLog({
            action: "PRODUCT_STATUS_CHANGED",
            message: `Product \"${updated.name}\" status changed to ${updated.status}`,
            entityType: "Product",
            entityId: updated.id,
            userId,
        });
    }
    return updated;
};
const restockProduct = async (id, payload, userId) => {
    const existing = await prisma.product.findUnique({
        where: { id },
    });
    if (!existing) {
        throw new ApiError(404, "Product not found");
    }
    const nextStock = existing.stockQuantity + payload.restockQuantity;
    const status = nextStock <= 0 ? "OUT_OF_STOCK" : "ACTIVE";
    const updated = await prisma.product.update({
        where: { id },
        data: {
            stockQuantity: nextStock,
            status,
        },
        include: {
            category: true,
        },
    });
    await syncRestockQueue(updated.id, updated.stockQuantity, updated.minStockThreshold, userId, payload.note);
    await createActivityLog({
        action: "STOCK_UPDATED",
        message: `Stock updated for \"${updated.name}\"`,
        entityType: "Product",
        entityId: updated.id,
        userId,
        metadata: {
            previousStock: existing.stockQuantity,
            restockQuantity: payload.restockQuantity,
            currentStock: updated.stockQuantity,
        },
    });
    return updated;
};
const deactivateProduct = async (id, userId) => {
    const existing = await prisma.product.findUnique({
        where: { id },
    });
    if (!existing) {
        throw new ApiError(404, "Product not found");
    }
    const updated = await prisma.product.update({
        where: { id },
        data: {
            isActive: false,
        },
    });
    await createActivityLog({
        action: "PRODUCT_DEACTIVATED",
        message: `Product \"${updated.name}\" was deactivated`,
        entityType: "Product",
        entityId: updated.id,
        userId,
    });
    return updated;
};
export const ProductService = {
    getProductById,
    createProduct,
    getProducts,
    updateProduct,
    restockProduct,
    deactivateProduct,
};
