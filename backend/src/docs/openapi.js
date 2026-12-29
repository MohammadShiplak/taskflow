const response = (description) => ({ description });
const secured = [{ BearerAuth: [] }];
const operation = (summary, status = "200", security = secured) => ({
  summary,
  ...(security ? { security } : {}),
  responses: { [status]: response("Successful response") },
});
const idParameter = (name) => ({
  name,
  in: "path",
  required: true,
  schema: { type: "string" },
});

export const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "TaskFlow API",
    version: "1.0.0",
  },
  paths: {
    "/api/v1/auth/register": {
      post: operation("Register a user", "201", null),
    },
    "/api/v1/auth/login": {
      post: operation("Log in and create a session", "200", null),
    },
    "/api/v1/auth/refresh": {
      post: operation("Refresh an access token", "200", null),
    },
    "/api/v1/auth/logout": {
      post: operation("Log out the current session", "204", null),
    },
    "/api/v1/auth/logout-all": {
      post: operation("Log out all sessions", "204"),
    },
    "/api/v1/auth/me": {
      get: operation("Get the current user", "200"),
    },
    "/api/v1/tasks": {
      get: operation("List tasks"),
      post: operation("Create a task", "201"),
    },
    "/api/v1/tasks/{id}": {
      parameters: [idParameter("id")],
      get: operation("Get a task"),
      patch: operation("Update a task"),
      delete: operation("Delete a task", "204"),
    },
    "/api/v1/tasks/{taskId}/subtasks": {
      parameters: [idParameter("taskId")],
      post: operation("Add a subtask", "201"),
    },
    "/api/v1/tasks/{taskId}/subtasks/{subtaskId}": {
      parameters: [idParameter("taskId"), idParameter("subtaskId")],
      patch: operation("Update a subtask"),
      delete: operation("Delete a subtask"),
    },
    "/api/v1/projects": {
      get: operation("List projects"),
      post: operation("Create a project", "201"),
    },
    "/api/v1/projects/{id}": {
      parameters: [idParameter("id")],
      get: operation("Get a project"),
      patch: operation("Update a project"),
      delete: operation("Delete a project", "204"),
    },
    "/api/v1/dashboard": {
      get: operation("Get dashboard data"),
    },
  },
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
};
