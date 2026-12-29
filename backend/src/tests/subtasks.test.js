import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";
import { MAX_SUBTASKS } from "../constants/task.constants.js";
import { Task } from "../models/task.model.js";
import { api, createTask, loginAs, startDb, stopDb } from "./helpers.js";

let alice, bob, task, url;

beforeAll(async () => {
  await startDb();
  alice = (await loginAs("alice@test.com")).token;
  bob = (await loginAs("bob@test.com")).token;
});
beforeEach(async () => {
  await Task.deleteMany({});
  task = await createTask(alice);
  url = `/tasks/${task._id}/subtasks`;
});
afterAll(stopDb);

const add = async () => {
  const res = await api(alice, "post", url).send({ title: "Step" }).expect(201);
  return res.body.data.task.subtasks[0];
};

describe("subtasks", () => {
  test("adds, completes and deletes", async () => {
    const sub = await add();
    expect(sub.isCompleted).toBe(false);

    const done = await api(alice, "patch", `${url}/${sub._id}`)
      .send({ isCompleted: true })
      .expect(200);
    expect(done.body.data.task.subtasks[0].isCompleted).toBe(true);

    const gone = await api(alice, "delete", `${url}/${sub._id}`).expect(200);
    expect(gone.body.data.task.subtasks).toHaveLength(0);
  });

  test("hides them from another user", async () => {
    const sub = await add();
    await api(bob, "post", url).send({ title: "Hack" }).expect(404);
    await api(bob, "patch", `${url}/${sub._id}`)
      .send({ title: "Hack" })
      .expect(404);
    await api(bob, "delete", `${url}/${sub._id}`).expect(404);
    const saved = await Task.findById(task._id);
    expect(saved.subtasks).toHaveLength(1);
    expect(saved.subtasks[0].title).toBe("Step");
  });

  test("rejects bad input", async () => {
    const sub = await add();
    await api(alice, "post", url).send({}).expect(400);
    await api(alice, "patch", `${url}/${sub._id}`).send({}).expect(400);
    await api(alice, "delete", `${url}/abc`).expect(400);
  });

  test("enforces the maximum", async () => {
    const subtasks = Array.from({ length: MAX_SUBTASKS }, (_, i) => ({
      title: `S${i}`,
    }));
    await Task.updateOne({ _id: task._id }, { subtasks });
    await api(alice, "post", url)
      .send({ title: "One too many" })
      .expect(409);
  });
});
