export type ICreateCategoryPayload = {
  name: string;
};

export type ICategoryFilters = {
  searchTerm?: string;
  page?: number;
  limit?: number;
};
