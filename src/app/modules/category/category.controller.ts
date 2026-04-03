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

const getCategoryDetails = catchAsync(async (req: Request, res: Response) => {
  const parsedParams = CategoryValidation.categoryDetailsParamSchema.parse({
    params: req.params,
  });

  const result = await CategoryService.getCategoryDetails(
    parsedParams.params.id,
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Category details retrieved successfully",
    data: result,
  });
});

const updateCategory = catchAsync(async (req: Request, res: Response) => {
  const parsedParams = CategoryValidation.objectIdParamSchema.parse({
    params: req.params,
  });
  const parsedBody = CategoryValidation.updateCategorySchema.parse({
    body: req.body,
  });

  const result = await CategoryService.updateCategory(
    parsedParams.params.id,
    parsedBody.body,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Category updated successfully",
    data: result,
  });
});

const deleteCategory = catchAsync(async (req: Request, res: Response) => {
  const parsedParams = CategoryValidation.objectIdParamSchema.parse({
    params: req.params,
  });

  const result = await CategoryService.deleteCategory(
    parsedParams.params.id,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Category deleted successfully",
    data: result,
  });
});

const banCategoryByAdmin = catchAsync(async (req: Request, res: Response) => {
  const parsedParams = CategoryValidation.objectIdParamSchema.parse({
    params: req.params,
  });

  const result = await CategoryService.banCategoryByAdmin(
    parsedParams.params.id,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Category banned successfully",
    data: result,
  });
});

export const CategoryController = {
  createCategory,
  getCategories,
  getCategoryDetails,
  updateCategory,
  deleteCategory,
  banCategoryByAdmin,
};
