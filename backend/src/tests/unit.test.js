import { describe, expect, test, vi } from "vitest";
import { authorize } from "../middleware/auth.middleware.js";
import { buildTaskFilter } from "../services/task.filters.js";
import { buildTaskSort } from "../services/task.sort.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import {
  buildPaginationMeta,
  getSkip,
} from "../utils/pagination.js";
import { hashToken } from "../utils/tokens.js";

describe("authorize", () => {
  const run = (role) => {
    const next = vi.fn();
    authorize("admin")({ user: { role } }, {}, next);
    return next;
  };

  test("lets an allowed role continue", () => {
    expect(run("admin")).toHaveBeenCalledWith();
  });

  test("gives others a 403", () => {
    expect(run("user")).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 403 }),
    );
  });
});

test("pagination maths", () => {
  expect(getSkip(3, 10)).toBe(20);
  expect(buildPaginationMeta({ page: 1, limit: 10, total: 0 })).toMatchObject({
    totalPages: 1,
    hasNextPage: false,
  });
});

test("escapeRegex neutralises special characters", () => {
  expect(new RegExp(escapeRegex("a.b")).test("axb")).toBe(false);
});

test("task filter is always scoped to the owner", () => {
  expect(buildTaskFilter("u1", { isArchived: false })).toEqual({
    owner: "u1",
    isArchived: false,
  });
});

test("priority sorts by rank with a tie-breaker", () => {
  expect(buildTaskSort("priority", "desc")).toEqual({
    priorityRank: -1,
    _id: -1,
  });
});

test("hashToken is stable and not the raw token", () => {
  expect(hashToken("abc")).toBe(hashToken("abc"));
  expect(hashToken("abc")).not.toBe("abc");
});
