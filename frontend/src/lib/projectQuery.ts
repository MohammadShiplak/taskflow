import { z } from "zod";
import {
  PROJECT_SORT_VALUES,
  PROJECT_STATUS_VALUES,
} from "../constants/project.constants";
import type { ListProjectsParams } from "../types/api";
import { pageSchema, read, searchSchema } from "./urlParams";

export const PROJECT_PAGE_LIMIT = 12;

const statusSchema = z.enum(PROJECT_STATUS_VALUES);
const sortBySchema = z.enum(PROJECT_SORT_VALUES);
const orderSchema = z.enum(["asc", "desc"]);

export function parseProjectParams(sp: URLSearchParams): ListProjectsParams {
  return {
    page: read(pageSchema, sp.get("page")) ?? 1,
    limit: PROJECT_PAGE_LIMIT,
    sortBy: read(sortBySchema, sp.get("sortBy")) ?? "createdAt",
    order: read(orderSchema, sp.get("order")) ?? "desc",
    search: read(searchSchema, sp.get("search")),
    status: read(statusSchema, sp.get("status")),
  };
}
