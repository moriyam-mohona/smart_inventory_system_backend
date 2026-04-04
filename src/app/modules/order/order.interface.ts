export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type IOrderItemPayload = {
  productId: string;
  quantity: number;
};

export type ICreateOrderPayload = {
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  items: IOrderItemPayload[];
};

export type IUpdateOrderStatusPayload = {
  status: OrderStatus;
};

export type IOrderFilters = {
  status?: OrderStatus;
  date?: string;
  page?: number;
  limit?: number;
};
