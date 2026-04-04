import express from "express";
import { UserRoutes } from "../modules/user/user.route.js";
import { CategoryRoutes } from "../modules/category/category.route.js";
import { ProductRoutes } from "../modules/product/product.route.js";
import { OrderRoutes } from "../modules/order/order.route.js";
import { RestockQueueRoutes } from "../modules/restockQueue/restockQueue.route.js";
import { DashboardRoutes } from "../modules/dashboard/dashboard.route.js";
import { ActivityLogRoutes } from "../modules/activityLog/activityLog.route.js";
import AnalyticsRoutes from "../modules/analytics/analytics.route.js";
const router = express.Router();
const moduleRoutes = [
    {
        path: "/auth",
        route: UserRoutes,
    },
    {
        path: "/categories",
        route: CategoryRoutes,
    },
    {
        path: "/products",
        route: ProductRoutes,
    },
    {
        path: "/orders",
        route: OrderRoutes,
    },
    {
        path: "/restock-queue",
        route: RestockQueueRoutes,
    },
    {
        path: "/dashboard",
        route: DashboardRoutes,
    },
    {
        path: "/activity-logs",
        route: ActivityLogRoutes,
    },
    {
        path: "/analytics",
        route: AnalyticsRoutes,
    },
];
moduleRoutes.forEach((r) => router.use(r.path, r.route));
export default router;
