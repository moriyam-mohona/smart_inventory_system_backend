import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync.js";
import sendResponse from "../../../shared/sendResponse.js";
import { OrderService } from "./order.service.js";
import { OrderValidation } from "./order.validation.js";

const createOrder = catchAsync(async (req: Request, res: Response) => {
  const parsed = OrderValidation.createOrderSchema.parse({ body: req.body });
  const result = await OrderService.createOrder(
    parsed.body,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Order created successfully",
    data: result,
  });
});

const getOrders = catchAsync(async (req: Request, res: Response) => {
  const parsed = OrderValidation.orderQuerySchema.parse({ query: req.query });
  const result = await OrderService.getOrders(parsed.query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Orders retrieved successfully",
    meta: result.meta,
    data: result.data,
  });
});

const getOrderDetails = catchAsync(async (req: Request, res: Response) => {
  const params = OrderValidation.objectIdParamSchema.parse({
    params: req.params,
  });

  const result = await OrderService.getOrderDetails(params.params.id);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Order details retrieved successfully",
    data: result,
  });
});

const updateOrderStatus = catchAsync(async (req: Request, res: Response) => {
  const params = OrderValidation.objectIdParamSchema.parse({
    params: req.params,
  });
  const parsed = OrderValidation.updateOrderStatusSchema.parse({
    body: req.body,
  });

  const result = await OrderService.updateOrderStatus(
    params.params.id,
    parsed.body,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Order status updated successfully",
    data: result,
  });
});

const cancelOrder = catchAsync(async (req: Request, res: Response) => {
  const params = OrderValidation.objectIdParamSchema.parse({
    params: req.params,
  });
  const result = await OrderService.cancelOrder(
    params.params.id,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Order cancelled successfully",
    data: result,
  });
});

export const OrderController = {
  createOrder,
  getOrders,
  getOrderDetails,
  updateOrderStatus,
  cancelOrder,
};
