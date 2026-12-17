import mongoose from "mongoose";
import { TASK_STATUS } from "../constants/task.constants.js";
import Project from "../models/project.model.js";
import { Task } from "../models/task.model.js";
import { AppError } from "../utils/AppError.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { buildPaginationMeta, getSkip } from "../utils/pagination.js";

export async function createProject(userId, data) {
  try {
    return await Project.create({ ...data, owner: userId });
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError("A project with this name already exists", 409);
    }
    throw err;
  }
}

export async function assertProjectOwned(userId, projectId) {
  if (!projectId) return;

  const exists = await Project.exists({ _id: projectId, owner: userId });
  if (!exists) throw new AppError("Project not found", 404);
}

export async function listProjects(userId, query) {
  const filter = { owner: userId };
  if (query.status) filter.status = query.status;
  if (query.search) {
    filter.name = new RegExp(escapeRegex(query.search), "i");
  }

  const direction = query.order === "asc" ? 1 : -1;
  const sort = { [query.sortBy]: direction, _id: direction };

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort(sort)
      .skip(getSkip(query.page, query.limit))
      .limit(query.limit)
      .lean(),
    Project.countDocuments(filter),
  ]);

  const stats = await Task.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(userId),
        project: { $in: projects.map((project) => project._id) },
        isArchived: false,
      },
    },
    {
      $group: {
        _id: "$project",
        total: { $sum: 1 },
        completed: {
          $sum: {
            $cond: [{ $eq: ["$status", TASK_STATUS.COMPLETED] }, 1, 0],
          },
        },
      },
    },
  ]);

  const statsByProject = new Map(
    stats.map((stat) => [String(stat._id), stat]),
  );
  const items = projects.map((project) => {
    const stat = statsByProject.get(String(project._id)) ?? {
      total: 0,
      completed: 0,
    };
    return {
      ...project,
      taskCount: stat.total,
      completionPercentage:
        stat.total === 0 ? 0 : Math.round((stat.completed / stat.total) * 100),
    };
  });

  return {
    items,
    meta: buildPaginationMeta({
      page: query.page,
      limit: query.limit,
      total,
    }),
  };
}

export async function deleteProject(userId, projectId) {
  const project = await Project.findOne({ _id: projectId, owner: userId });
  if (!project) return false;

  await Task.updateMany(
    { owner: userId, project: project._id },
    { $set: { project: null } },
  );
  await project.deleteOne();
  return true;
}
