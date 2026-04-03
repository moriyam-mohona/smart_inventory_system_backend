// Admin Analytics Interfaces
export interface AdminAnalyticsDashboard {
  summary: AdminSummary;
  orderMetrics: AdminOrderMetrics;
  stockLifecycle: StockLifecycle;
  fulfillmentStatus: FulfillmentStatus;
  revenueAnalytics: RevenueAnalytics;
  productPerformance: ProductPerformance[];
  restockAnalytics: RestockAnalytics;
}

export interface AdminSummary {
  totalOrdersThisMonth: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenueThisMonth: number;
  monthOverMonthGrowth: number; // Percentage
  activeProducts: number;
}

export interface AdminOrderMetrics {
  totalOrders: number;
  byStatus: {
    pending: number;
    confirmed: number;
    shipped: number;
    delivered: number;
    cancelled: number;
  };
  averageOrderValue: number;
  totalCustomers: number;
}

export interface StockLifecycle {
  totalProducts: number;
  activeProducts: number;
  outOfStockProducts: number;
  lowStockWarnings: number;
  productsNeedingRestock: Product[];
}

export interface FulfillmentStatus {
  pendingAuthorization: number;
  processingOrders: number;
  completedOrders: number;
  fulfilledOrders: number;
  cancellationRate: number; // Percentage
}

export interface RevenueAnalytics {
  totalRevenueThisMonth: number;
  revenueToday: number;
  averageDailyRevenue: number;
  topSellingProducts: ProductRevenue[];
  categoryRevenue: CategoryRevenue[];
}

export interface ProductRevenue {
  productId: string;
  productName: string;
  category: string;
  totalSales: number;
  unitsSold: number;
  totalRevenue: number;
}

export interface CategoryRevenue {
  categoryId: string;
  categoryName: string;
  totalRevenue: number;
  orderCount: number;
  unitsSold: number;
}

export interface ProductPerformance {
  productId: string;
  productName: string;
  category: string;
  stockQuantity: number;
  minStockThreshold: number;
  status: "LOW_STOCK" | "OK" | "OUT_OF_STOCK";
  unitsSoldThisMonth: number;
  turnoverRate: number;
  lastRestocked: Date;
}

export interface RestockAnalytics {
  itemsInRestockQueue: number;
  highPriorityItems: number;
  totalRestockedThisMonth: number;
  averageRestockTime: number; // In hours
  restockTrend: RestockTrendItem[];
}

export interface RestockTrendItem {
  date: Date;
  itemsAdded: number;
  itemsCompleted: number;
}

// Manager Analytics Interfaces
export interface ManagerAnalyticsDashboard {
  summary: ManagerSummary;
  todayMetrics: TodayMetrics;
  orderOverview: ManagerOrderOverview;
  lowStockItems: ProductStock[];
  revenueOverview: ManagerRevenueOverview;
  recentActivities: ActivitySummary[];
}

export interface ManagerSummary {
  totalOrdersToday: number;
  pendingOrdersForManager: number;
  completedOrdersToday: number;
  revenueToday: number;
  lowStockAlert: number;
}

export interface TodayMetrics {
  ordersCreated: number;
  ordersConfirmed: number;
  ordersShipped: number;
  ordersDelivered: number;
}

export interface ManagerOrderOverview {
  awaitingConfirmation: number;
  awaitingShipment: number;
  awaitingDelivery: number;
  delivered: number;
}

export interface ProductStock {
  productId: string;
  productName: string;
  category: string;
  currentStock: number;
  minStockThreshold: number;
  status: "LOW_STOCK" | "OK" | "OUT_OF_STOCK";
}

export interface ManagerRevenueOverview {
  revenueToday: number;
  ordersValue: number;
  averageOrderValue: number;
}

export interface ActivitySummary {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: Date;
  details?: Record<string, any>;
}

// Common
export interface Product {
  id: string;
  name: string;
  category: {
    id: string;
    name: string;
  };
  stockQuantity: number;
  minStockThreshold: number;
  price: number;
  status: string;
}

export interface DateRangeFilter {
  startDate?: Date;
  endDate?: Date;
}

export interface AnalyticsResponse<T> {
  success: boolean;
  message: string;
  data: T;
  generatedAt: Date;
}
