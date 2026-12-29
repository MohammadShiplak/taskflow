import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { app } from "../app.js";

app.set("trust proxy", 1);

let mongo;
let counter = 0;

export const nextIp = () =>
  `10.0.${Math.floor(counter / 250)}.${(counter++ % 250) + 1}`;

export async function startDb() {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}

export async function stopDb() {
  await mongoose.disconnect();
  await mongo.stop();
}

export function api(token, method, url) {
  const req = request(app)[method](`/api/v1${url}`).set("X-Forwarded-For", nextIp());
  return token ? req.set("Authorization", token) : req;
}

export const refreshCookie = (res) => res.headers["set-cookie"][0].split(";")[0];

export async function loginAs(email, password = "Password123") {
  await api(null, "post", "/auth/register")
    .send({ name: "Test", email, password })
    .expect(201);
  const res = await api(null, "post", "/auth/login")
    .send({ email, password })
    .expect(200);
  return {
    token: `Bearer ${res.body.data.accessToken}`,
    cookie: refreshCookie(res),
    user: res.body.data.user,
  };
}

export async function createTask(token, data = {}) {
  const res = await api(token, "post", "/tasks")
    .send({ title: "Task", ...data })
    .expect(201);
  return res.body.data.task;
}
