import prisma from "../../../lib/prisma.js";
import ApiError from "../../../errors/apiError.js";
import { paginationHelpers } from "../../../utils/paginationHelpers.js";
import { createActivityLog } from "../activityLog/activityLog.utils.js";
const createCategory = async (payload, userId) => {
    const normalizedName = payload.name.trim();
    const existing = await prisma.category.findFirst({
        where: { name: normalizedName },
    });
    if (existing) {
        throw new ApiError(409, "Category already exists");
    }
    const category = await prisma.category.create({
        data: {
            name: normalizedName,
            isActive: true,
            createdById: userId,
        },
    });
    await createActivityLog({
        action: "CATEGORY_CREATED",
        message: `Category \"${category.name}\" created`,
        entityType: "Category",
        entityId: category.id,
        userId,
    });
    return category;
};
const getCategories = async (filters) => {
    const { page, limit, skip, sortBy, sortOrder } = paginationHelpers.calculatePagination({
        page: filters.page,
        limit: filters.limit,
    });
    const where = {};
    if (filters.searchTerm) {
        where.name = {
            contains: filters.searchTerm,
        };
    }
    if (!filters.includeBanned) {
        where.isActive = {
            not: false,
        };
    }
    const [data, total] = await Promise.all([
        prisma.category.findMany({
            where,
            skip,
            take: limit,
            orderBy: {
                [sortBy]: sortOrder,
            },
            include: {
                _count: {
                    select: {
                        products: true,
                    },
                },
            },
        }),
        prisma.category.count({ where }),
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
const getCategoryDetails = async (categoryId) => {
    const category = await prisma.category.findUnique({
        where: { id: categoryId },
        select: {
            id: true,
            name: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
            createdBy: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                },
            },
            products: {
                orderBy: {
                    createdAt: "desc",
                },
                select: {
                    id: true,
                    name: true,
                    sku: true,
                    price: true,
                    stockQuantity: true,
                    minStockThreshold: true,
                    status: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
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
    });
    if (!category) {
        throw new ApiError(404, "Category not found");
    }
    const products = category.products;
    return {
        ...category,
        summary: {
            totalProducts: products.length,
            activeProducts: products.filter((product) => product.isActive).length,
            outOfStockProducts: products.filter((product) => product.status === "OUT_OF_STOCK" || product.stockQuantity <= 0).length,
        },
    };
};
const updateCategory = async (categoryId, payload, userId) => {
    const existing = await prisma.category.findUnique({
        where: { id: categoryId },
        select: {
            id: true,
            name: true,
            isActive: true,
        },
    });
    if (!existing) {
        throw new ApiError(404, "Category not found");
    }
    if (existing.isActive === false) {
        throw new ApiError(400, "Banned category cannot be updated");
    }
    const normalizedName = payload.name.trim();
    const duplicate = await prisma.category.findFirst({
        where: {
            name: normalizedName,
            id: {
                not: categoryId,
            },
        },
        select: {
            id: true,
        },
    });
    if (duplicate) {
        throw new ApiError(409, "Category name already exists");
    }
    const updated = await prisma.category.update({
        where: { id: categoryId },
        data: {
            name: normalizedName,
        },
    });
    await createActivityLog({
        action: "CATEGORY_CREATED",
        message: `Category \"${existing.name}\" renamed to \"${updated.name}\"`,
        entityType: "Category",
        entityId: updated.id,
        userId,
    });
    return updated;
};
const deleteCategory = async (categoryId, userId) => {
    const existing = await prisma.category.findUnique({
        where: { id: categoryId },
        include: {
            _count: {
                select: {
                    products: true,
                },
            },
        },
    });
    if (!existing) {
        throw new ApiError(404, "Category not found");
    }
    if (existing._count.products > 0) {
        throw new ApiError(400, "Cannot delete category with existing products. Move products first or ban the category.");
    }
    await prisma.category.delete({
        where: { id: categoryId },
    });
    await createActivityLog({
        action: "CATEGORY_CREATED",
        message: `Category \"${existing.name}\" deleted`,
        entityType: "Category",
        entityId: existing.id,
        userId,
    });
    return {
        id: existing.id,
        name: existing.name,
    };
};
const banCategoryByAdmin = async (categoryId, adminId) => {
    const existing = await prisma.category.findUnique({
        where: { id: categoryId },
        select: {
            id: true,
            name: true,
            isActive: true,
        },
    });
    if (!existing) {
        throw new ApiError(404, "Category not found");
    }
    if (existing.isActive === false) {
        throw new ApiError(400, "Category is already banned");
    }
    const banned = await prisma.category.update({
        where: { id: categoryId },
        data: {
            isActive: false,
        },
    });
    await createActivityLog({
        action: "CATEGORY_CREATED",
        message: `Category \"${banned.name}\" banned by admin`,
        entityType: "Category",
        entityId: banned.id,
        userId: adminId,
    });
    return banned;
};
export const CategoryService = {
    createCategory,
    getCategories,
    getCategoryDetails,
    updateCategory,
    deleteCategory,
    banCategoryByAdmin,
};
