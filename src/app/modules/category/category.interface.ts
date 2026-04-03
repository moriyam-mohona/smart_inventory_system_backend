export type ICreateCategoryPayload = {
  name: string;
};

export type IUpdateCategoryPayload = {
  name: string;
};

export type ICategoryFilters = {
  searchTerm?: string;
  includeBanned?: boolean;
  page?: number;
  limit?: number;
};

export type ICategoryDetails = {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
  products: Array<{
    id: string;
    name: string;
    sku: string | null;
    price: number;
    stockQuantity: number;
    minStockThreshold: number;
    status: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    createdBy: {
      id: string;
      name: string;
      email: string;
      role: string;
    } | null;
  }>;
  summary: {
    totalProducts: number;
    activeProducts: number;
    outOfStockProducts: number;
  };
};
