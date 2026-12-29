import { afterAll, beforeAll, expect, test } from "vitest";
import request from "supertest";
import { app } from "../app.js";
import { startDb, stopDb } from "./helpers.js";

beforeAll(startDb);
afterAll(stopDb);

test("health check reports ok", async () => {
  await request(app)
    .get("/health")
    .expect(200, { status: "ok", database: "connected" });
});

test("unknown route returns 404", async () => {
  await request(app).get("/nope").expect(404);
});

test("serves the API docs", async () => {
  const res = await request(app).get("/api-docs/").expect(200);
  expect(res.body.openapi).toBe("3.1.0");
  expect(res.body.paths["/api/v1/tasks"]).toHaveProperty("get");
});

test("sends security and CORS headers", async () => {
  const res = await request(app).get("/health");
  expect(res.headers["x-content-type-options"]).toBe("nosniff");
  expect(res.headers["access-control-allow-origin"]).toBe(
    "http://localhost:5173",
  );
});

test("rejects invalid JSON", async () => {
  await request(app)
    .post("/api/v1/auth/login")
    .set("Content-Type", "application/json")
    .send('{"email":')
    .expect(400);
});

test("rejects a body over 10kb", async () => {
  await request(app)
    .post("/api/v1/auth/login")
    .send({ email: "a".repeat(20000) })
    .expect(413);
});
