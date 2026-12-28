import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";
import Project from "../models/project.model.js";
import { Task } from "../models/task.model.js";
import { api, createTask, loginAs, startDb, stopDb } from "./helpers.js";

let alice, bob;

beforeAll(async () => {
  await startDb();
  alice = (await loginAs("alice@test.com")).token;
  bob = (await loginAs("bob@test.com")).token;
});
beforeEach(() => Promise.all([Project.deleteMany({}), Task.deleteMany({})]));
afterAll(stopDb);

async function createProject(token, data = {}) {
  const res = await api(token, "post", "/projects")
    .send({ name: "Alpha", ...data })
    .expect(201);
  return res.body.data.project;
}

describe("create", () => {
  test("applies defaults", async () => {
    const project = await createProject(alice);
    expect(project).toMatchObject({ status: "not_started", color: "#3b82f6" });
  });

  test("rejects a duplicate name for the same user only", async () => {
    await createProject(alice);
    await api(alice, "post", "/projects").send({ name: "ALPHA" }).expect(409);
    await createProject(bob);
  });

  test.each([
    ["no name", {}],
    ["bad color", { name: "A", color: "red" }],
    [
      "dates reversed",
      { name: "A", startDate: "2027-02-01", endDate: "2027-01-01" },
    ],
    ["unknown field", { name: "A", owner: "hacker" }],
  ])("rejects %s", async (_name, body) => {
    await api(alice, "post", "/projects").send(body).expect(400);
  });
});

describe("list", () => {
  test("shows only my projects, with progress", async () => {
    const project = await createProject(alice);
    await createProject(bob, { name: "Bob's" });
    await createTask(alice, { project: project._id, status: "completed" });
    await createTask(alice, { project: project._id });

    const res = await api(alice, "get", "/projects").expect(200);
    expect(res.body.data.projects).toHaveLength(1);
    expect(res.body.data.projects[0]).toMatchObject({
      taskCount: 2,
      completionPercentage: 50,
    });
    expect(res.body.data.meta.total).toBe(1);
  });

  test("searches and filters by status", async () => {
    await createProject(alice, { name: "Website", status: "active" });
    await createProject(alice, { name: "Mobile" });

    const search = await api(alice, "get", "/projects?search=web").expect(200);
    expect(search.body.data.projects.map((p) => p.name)).toEqual(["Website"]);
    const active = await api(alice, "get", "/projects?status=active").expect(
      200,
    );
    expect(active.body.data.projects).toHaveLength(1);
  });

  test("rejects a limit over 100", async () => {
    await api(alice, "get", "/projects?limit=101").expect(400);
  });
});

describe("delete", () => {
  test("keeps the tasks and clears their project", async () => {
    const project = await createProject(alice);
    const task = await createTask(alice, { project: project._id });
    await api(alice, "delete", `/projects/${project._id}`).expect(204);
    expect((await Task.findById(task._id)).project).toBeNull();
  });

  test("hides another user's project", async () => {
    const project = await createProject(alice);
    await api(bob, "delete", `/projects/${project._id}`).expect(404);
    expect(await Project.exists({ _id: project._id })).toBeTruthy();
  });

  test("returns 404 for an invalid id", async () => {
    await api(alice, "delete", "/projects/abc").expect(404);
  });
});
