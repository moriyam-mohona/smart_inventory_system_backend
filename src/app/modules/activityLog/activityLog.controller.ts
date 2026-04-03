import { Request, Response } from "express";
import catchAsync from "../../../shared/catchAsync.js";
import sendResponse from "../../../shared/sendResponse.js";
import { ActivityLogService } from "./activityLog.service.js";

const getRecentActivities = catchAsync(async (req: Request, res: Response) => {
  const limit = req.query.limit ? Number(req.query.limit) : 10;
  const result = await ActivityLogService.getRecentActivities(limit, {
    userId: String(req.user.userId),
    role: String(req.user.role),
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Recent activities retrieved successfully",
    data: result,
  });
});

export const ActivityLogController = {
  getRecentActivities,
};
