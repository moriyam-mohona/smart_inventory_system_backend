import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync.js";
import sendResponse from "../../../shared/sendResponse.js";
import { ProductService } from "./product.service.js";
import { ProductValidation } from "./product.validation.js";

const createProduct = catchAsync(async (req: Request, res: Response) => {
  const parsed = ProductValidation.createProductSchema.parse({
    body: req.body,
  });
  const result = await ProductService.createProduct(
    parsed.body,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Product created successfully",
    data: result,
  });
});

const getProductById = catchAsync(async (req: Request, res: Response) => {
  const params = ProductValidation.objectIdParamSchema.parse({
    params: req.params,
  });
  const result = await ProductService.getProductById(params.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product details retrieved successfully",
    data: result,
  });
});

const getProducts = catchAsync(async (req: Request, res: Response) => {
  const parsed = ProductValidation.productQuerySchema.parse({
    query: req.query,
  });
  const result = await ProductService.getProducts(parsed.query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Products retrieved successfully",
    meta: result.meta,
    data: result.data,
  });
});

const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const params = ProductValidation.objectIdParamSchema.parse({
    params: req.params,
  });
  const parsed = ProductValidation.updateProductSchema.parse({
    body: req.body,
  });

  const result = await ProductService.updateProduct(
    params.params.id,
    parsed.body,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product updated successfully",
    data: result,
  });
});

const restockProduct = catchAsync(async (req: Request, res: Response) => {
  const params = ProductValidation.objectIdParamSchema.parse({
    params: req.params,
  });
  const parsed = ProductValidation.restockProductSchema.parse({
    body: req.body,
  });

  const result = await ProductService.restockProduct(
    params.params.id,
    parsed.body,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product restocked successfully",
    data: result,
  });
});

const deactivateProduct = catchAsync(async (req: Request, res: Response) => {
  const params = ProductValidation.objectIdParamSchema.parse({
    params: req.params,
  });
  
  const result = await ProductService.deactivateProduct(
    params.params.id,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product deactivated successfully",
    data: result,
  });
});

export const ProductController = {
  createProduct,
  getProductById,
  getProducts,
  updateProduct,
  restockProduct,
  deactivateProduct,
};
