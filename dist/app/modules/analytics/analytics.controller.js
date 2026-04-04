import { AnalyticsService } from "./analytics.service.js";
import catchAsync from "../../../shared/catchAsync.js";
import sendResponse from "../../../shared/sendResponse.js";
export const getAdminAnalyticsDashboard = catchAsync(async (req, res) => {
    const period = req.query.period || "month";
    const result = await AnalyticsService.getAdminDashboard(period);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Admin analytics dashboard retrieved successfully",
        data: result,
    });
});
export const getManagerAnalyticsDashboard = catchAsync(async (req, res) => {
    const userId = req.user.userId;
    const result = await AnalyticsService.getManagerDashboard(userId);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Manager analytics dashboard retrieved successfully",
        data: result,
    });
});
export const AnalyticsController = {
    getAdminAnalyticsDashboard,
    getManagerAnalyticsDashboard,
};
