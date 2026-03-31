import { ActivityAction } from "../../../lib/prismaTypes.js";
import prisma from "../../../lib/prisma.js";
import ApiError from "../../../errors/apiError.js";
import { paginationHelpers } from "../../../utils/paginationHelpers.js";
import {
  ICategoryFilters,
  ICreateCategoryPayload,
} from "./category.interface.js";
import { createActivityLog } from "../activityLog/activityLog.utils.js";

const createCategory = async (
  payload: ICreateCategoryPayload,
  userId: string,
) => {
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
      createdById: userId,
    },
  });

  await createActivityLog({
    action: ActivityAction.CATEGORY_CREATED,
    message: `Category \"${category.name}\" created`,
    entityType: "Category",
    entityId: category.id,
    userId,
  });

  return category;
};

const getCategories = async (filters: ICategoryFilters) => {
  const { page, limit, skip, sortBy, sortOrder } =
    paginationHelpers.calculatePagination({
      page: filters.page,
      limit: filters.limit,
    });

  const where = filters.searchTerm
    ? {
        name: {
          contains: filters.searchTerm,
        },
      }
    : {};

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

export const CategoryService = {
  createCategory,
  getCategories,
};
