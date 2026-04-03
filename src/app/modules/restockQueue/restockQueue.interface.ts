export type RestockPriority = "HIGH" | "MEDIUM" | "LOW";

export type IRestockQueueFilters = {
  status?: "OPEN" | "CLOSED";
  priority?: RestockPriority;
  page?: number;
  limit?: number;
};

export type IRestockFromQueuePayload = {
  restockQuantity: number;
  note?: string;
};
