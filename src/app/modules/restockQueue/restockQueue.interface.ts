import { RestockPriority } from "../../../lib/prismaTypes.js";

export type IRestockQueueFilters = {
  status?: "OPEN" | "CLOSED";
  priority?: RestockPriority;
  page?: number;
  limit?: number;
};
