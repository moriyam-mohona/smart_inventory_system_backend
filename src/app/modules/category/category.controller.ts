import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync.js";
import sendResponse from "../../../shared/sendResponse.js";
import { CategoryValidation } from "./category.validation.js";
import { CategoryService } from "./category.service.js";

const createCategory = catchAsync(async (req: Request, res: Response) => {
  const parsed = CategoryValidation.createCategorySchema.parse({
    body: req.body,
  });
  const result = await CategoryService.createCategory(
    parsed.body,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Category created successfully",
    data: result,
  });
});

const getCategories = catchAsync(async (req: Request, res: Response) => {
  const parsed = CategoryValidation.categoryQuerySchema.parse({
    query: req.query,
  });
  const result = await CategoryService.getCategories(parsed.query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Categories retrieved successfully",
    meta: result.meta,
    data: result.data,
  });
});

export const CategoryController = {
  createCategory,
  getCategories,
};
