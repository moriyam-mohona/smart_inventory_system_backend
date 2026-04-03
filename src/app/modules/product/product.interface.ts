export type ProductStatus = "ACTIVE" | "OUT_OF_STOCK";

export type ICreateProductPayload = {
  name: string;
  categoryId: string;
  price: number;
  stockQuantity: number;
  minStockThreshold: number;
  sku?: string;
  status?: ProductStatus;
};

export type IUpdateProductPayload = {
  name?: string;
  categoryId?: string;
  price?: number;
  stockQuantity?: number;
  minStockThreshold?: number;
  sku?: string;
  status?: ProductStatus;
  isActive?: boolean;
};

export type IRestockProductPayload = {
  restockQuantity: number;
  note?: string;
};

export type IProductFilters = {
  searchTerm?: string;
  status?: ProductStatus;
  categoryId?: string;
  page?: number;
  limit?: number;
};
