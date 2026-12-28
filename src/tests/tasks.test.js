import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";

import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { Task } from "../models/task.model.js";
import { app } from "../app.js";

let mongo, alice, bob;

// send an authenticated request
const api = (token, method, url) =>
  request(app)[method](`/api/v1${url}`).set("Authorization", token);

async function loginAs(email) {
  const user = { email, password: "Password123" };
  await request(app)
    .post("/api/v1/auth/register")
    .send({ name: "Test", ...user })
    .expect(201);
  const res = await request(app)
    .post("/api/v1/auth/login")
    .send(user)
    .expect(200);
  return `Bearer ${res.body.data.accessToken}`;
}

async function createTask(token, data = {}) {
  const res = await api(token, "post", "/tasks")
    .send({ title: "Task", ...data })
    .expect(201);
  return res.body.data.task;
}

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  alice = await loginAs("alice@test.com");
  bob = await loginAs("bob@test.com");
});
beforeEach(() => Task.deleteMany({})); // each test starts with no tasks
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe("create", () => {
  test("applies defaults", async () => {
    const task = await createTask(alice);
    expect(task).toMatchObject({ status: "todo", priority: "medium" });
  });

  test("sets completedAt for a completed task", async () => {
    const task = await createTask(alice, { status: "completed" });
    expect(task.completedAt).toBeTruthy();
  });

  test.each([
    ["no title", {}],
    ["unknown field", { title: "A", owner: "hacker" }],
    ["bad project id", { title: "A", project: "abc" }],
    [
      "dates reversed",
      { title: "A", startDate: "2027-02-01", dueDate: "2027-01-01" },
    ],
  ])("rejects %s", async (_name, body) => {
    await api(alice, "post", "/tasks").send(body).expect(400);
  });

  test("rejects another user's project", async () => {
    const res = await api(bob, "post", "/projects")
      .send({ name: "Bob's" })
      .expect(201);
    await api(alice, "post", "/tasks")
      .send({ title: "A", project: res.body.data.project._id })
      .expect(404);
  });
});

describe("read", () => {
  test("lists only my tasks, with pagination", async () => {
    await createTask(alice);
    await createTask(alice);
    await createTask(bob);

    const res = await api(alice, "get", "/tasks?limit=1").expect(200);
    expect(res.body.data.tasks).toHaveLength(1);
    expect(res.body.data.meta).toMatchObject({ total: 2, totalPages: 2 });
  });

  test("rejects a limit over 100", async () => {
    await api(alice, "get", "/tasks?limit=101").expect(400);
  });

  test("returns 404 for an invalid id", async () => {
    await api(alice, "get", "/tasks/abc").expect(404);
  });
});

describe("update and delete", () => {
  test("completing and reopening manages completedAt", async () => {
    const { _id } = await createTask(alice);

    const done = await api(alice, "patch", `/tasks/${_id}`)
      .send({ status: "completed" })
      .expect(200);
    expect(done.body.data.task.completedAt).toBeTruthy();

    const reopened = await api(alice, "patch", `/tasks/${_id}`)
      .send({ status: "todo" })
      .expect(200);
    expect(reopened.body.data.task.completedAt).toBeUndefined();
  });

  test("null clears the due date", async () => {
    const { _id } = await createTask(alice, { dueDate: "2027-01-01" });
    const res = await api(alice, "patch", `/tasks/${_id}`)
      .send({ dueDate: null })
      .expect(200);
    expect(res.body.data.task.dueDate).toBeNull();
  });

  test("rejects an empty update", async () => {
    const { _id } = await createTask(alice);
    await api(alice, "patch", `/tasks/${_id}`).send({}).expect(400);
  });

  test("deletes my task", async () => {
    const { _id } = await createTask(alice);
    await api(alice, "delete", `/tasks/${_id}`).expect(204);
    await api(alice, "get", `/tasks/${_id}`).expect(404);
  });

  test.each(["get", "patch", "delete"])(
    "hides my task from others: %s",
    async (method) => {
      const { _id } = await createTask(alice);
      await api(bob, method, `/tasks/${_id}`)
        .send({ title: "Hacked" })
        .expect(404);
      expect((await Task.findById(_id)).title).toBe("Task"); // unchanged
    },
  );
});
