import { AppError } from "../utils/AppError.js";
import * as projectService from "../services/project.service.js";

export async function createProject(req, res) {
  const project = await projectService.createProject(
    req.user.id,
    req.validatedBody,
  );
  res.status(201).json({ status: "success", data: { project } });
}

export async function listProjects(req, res) {
  const { items, meta } = await projectService.listProjects(
    req.user.id,
    req.validatedQuery,
  );
  res.json({ status: "success", data: { projects: items, meta } });
}

export async function getProject(req, res) {
  const project = await projectService.getProject(
    req.user.id,
    req.params.id,
  );
  res.json({ status: "success", data: { project } });
}

export async function updateProject(req, res) {
  const project = await projectService.updateProject(
    req.user.id,
    req.params.id,
    req.validatedBody,
  );
  res.json({ status: "success", data: { project } });
}

export async function deleteProject(req, res) {
  const deleted = await projectService.deleteProject(
    req.user.id,
    req.params.id,
  );
  if (!deleted) throw new AppError("Project not found", 404);
  res.status(204).send();
}
