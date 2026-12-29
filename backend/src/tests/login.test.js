import { afterAll, beforeAll, expect, test } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { User } from "../models/user.model.js";
import { app } from "../app.js";

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await User.init();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

async function loginAS(email) {
  const user = { email, password: "password123" };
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

test("rejects requests without a token", async () => {
  await request(app).get("/api/v1/tasks").expect(401);
});

test("hides another user task", async () => {
  const alice = await loginAS("alice@test.com");
  const bob = await loginAS("bob@test.com");

  const created = await request(app)
    .post("/api/v1/tasks")
    .set("Authorization", alice)
    .send({ title: "private" })
    .expect(201);

  await request(app)
    .get(`/api/v1/tasks/${created.body.data.task._id}`)
    .set("Authorization", bob)
    .expect(404);
});
