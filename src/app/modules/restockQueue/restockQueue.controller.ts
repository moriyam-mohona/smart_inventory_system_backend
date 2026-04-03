import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync.js";
import sendResponse from "../../../shared/sendResponse.js";
import { RestockQueueValidation } from "./restockQueue.validation.js";
import { RestockQueueService } from "./restockQueue.service.js";

const listRestockQueue = catchAsync(async (req: Request, res: Response) => {
  const parsed = RestockQueueValidation.listRestockQueueSchema.parse({
    query: req.query,
  });
  const result = await RestockQueueService.listRestockQueue(parsed.query);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Restock queue retrieved successfully",
    meta: result.meta,
    data: result.data,
  });
});

const resolveRestockQueueItem = catchAsync(
  async (req: Request, res: Response) => {
    const params = RestockQueueValidation.objectIdParamSchema.parse({
      params: req.params,
    });

    const result = await RestockQueueService.resolveRestockQueueItem(
      params.params.id,
      String(req.user.userId),
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Restock queue item resolved",
      data: result,
    });
  },
);

const restockFromQueueItem = catchAsync(async (req: Request, res: Response) => {
  const params = RestockQueueValidation.objectIdParamSchema.parse({
    params: req.params,
  });
  const parsed = RestockQueueValidation.restockFromQueueSchema.parse({
    body: req.body,
  });

  const result = await RestockQueueService.restockFromQueueItem(
    params.params.id,
    parsed.body,
    String(req.user.userId),
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product restocked from queue successfully",
    data: result,
  });
});

export const RestockQueueController = {
  listRestockQueue,
  resolveRestockQueueItem,
  restockFromQueueItem,
};
