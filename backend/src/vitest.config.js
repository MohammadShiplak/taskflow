import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    hookTimeout: 60000, // first run downloads MongoDB
    env: {
      // fake values, only for tests
      MONGODB_URI: "mongodb://unused",
      JWT_ACCESS_SECRET: "test-secret-that-is-at-least-32-characters",
      JWT_ACCESS_EXPIRES_IN: "15m",
      LOG_LEVEL: "silent",
    },
  },
});
