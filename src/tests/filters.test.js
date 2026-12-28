import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { api, createTask, loginAs, startDb, stopDb } from "./helpers.js";

let alice;

beforeAll(async () => {
  await startDb();
  alice = (await loginAs("alice@test.com")).token;

  await createTask(alice, {
    title: "banana",
    priority: "low",
    tags: ["home"],
    dueDate: "2020-01-01",
  });
  await createTask(alice, {
    title: "Apple",
    priority: "urgent",
    tags: ["work", "home"],
    description: "fruit",
  });
  await createTask(alice, {
    title: "cherry",
    status: "completed",
    dueDate: "2030-01-01",
  });
  const old = await createTask(alice, { title: "old" });
  await api(alice, "patch", `/tasks/${old._id}`)
    .send({ isArchived: true })
    .expect(200);
});
afterAll(stopDb);

const titles = async (query) => {
  const res = await api(alice, "get", `/tasks?${query}`).expect(200);
  return res.body.data.tasks.map((task) => task.title).sort();
};

describe("search and filters", () => {
  test.each([
    ["", ["Apple", "banana", "cherry"]],
    ["search=APP", ["Apple"]],
    ["search=fruit", ["Apple"]],
    ["search=.*", []],
    ["status=completed", ["cherry"]],
    ["priority=low", ["banana"]],
    ["tags=work,home", ["Apple"]],
    ["overdue=true", ["banana"]],
    ["overdue=false", ["Apple", "cherry"]],
    ["dueAfter=2029-01-01", ["cherry"]],
    ["dueBefore=2021-01-01", ["banana"]],
    ["isArchived=true", ["old"]],
  ])("filters by '%s'", async (query, expected) => {
    expect(await titles(query)).toEqual(expected);
  });
});

describe("sorting and pagination", () => {
  const ordered = async (query) => {
    const res = await api(alice, "get", `/tasks?${query}`).expect(200);
    return res.body.data.tasks.map((task) => task.title);
  };

  test("sorts by priority rank", async () => {
    expect(await ordered("sortBy=priority&order=desc")).toEqual([
      "Apple",
      "cherry",
      "banana",
    ]);
  });

  test("sorts titles ignoring letter case", async () => {
    expect(await ordered("sortBy=title&order=asc")).toEqual([
      "Apple",
      "banana",
      "cherry",
    ]);
  });

  test("returns the requested page", async () => {
    const res = await api(alice, "get", "/tasks?page=2&limit=2").expect(200);
    expect(res.body.data.tasks).toHaveLength(1);
    expect(res.body.data.meta).toMatchObject({
      page: 2,
      hasNextPage: false,
      hasPrevPage: true,
    });
  });

  test.each([
    "sortBy=owner",
    "page=0",
    "hack=1",
    "dueAfter=2030-01-01&dueBefore=2020-01-01",
  ])("rejects '%s'", async (query) => {
    await api(alice, "get", `/tasks?${query}`).expect(400);
  });
});
