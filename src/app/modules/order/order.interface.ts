import { OrderStatus } from "../../../lib/prismaTypes.js";

export type IOrderItemPayload = {
  productId: string;
  quantity: number;
};

export type ICreateOrderPayload = {
  customerName: string;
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
