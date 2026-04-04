import catchAsync from "../../../shared/catchAsync.js";
import sendResponse from "../../../shared/sendResponse.js";
import { DashboardService } from "./dashboard.service.js";
const getDashboardSummary = catchAsync(async (_req, res) => {
    const result = await DashboardService.getDashboardSummary();
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Dashboard summary retrieved successfully",
        data: result,
    });
});
export const DashboardController = {
    getDashboardSummary,
};
