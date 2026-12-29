import mongoose from "mongoose";
import { TASK_STATUS } from "../constants/task.constants.js";
import Project from "../models/project.model.js";
import { Task } from "../models/task.model.js";
import { AppError } from "../utils/AppError.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { buildPaginationMeta, getSkip } from "../utils/pagination.js";

export async function withStats(userId, projects) {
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

  const statsByProject = new Map(stats.map((stat) => [String(stat._id), stat]));
  return projects.map((project) => {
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
}

export async function createProject(userId, data) {
  try {
    const project = await Project.create({ ...data, owner: userId });
    return {
      ...project.toObject(),
      taskCount: 0,
      completionPercentage: 0,
    };
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError("A project with this name already exists", 409);
    }
    throw err;
  }
}

export async function getProject(userId, projectId) {
  const project = await Project.findOne({
    _id: projectId,
    owner: userId,
  }).lean();
  if (!project) throw new AppError("Project not found", 404);

  const [stats] = await Task.aggregate([
    {
      $match: {
        owner: new mongoose.Types.ObjectId(userId),
        project: project._id,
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
  const total = stats?.total ?? 0;
  const completed = stats?.completed ?? 0;

  return {
    ...project,
    taskCount: total,
    completionPercentage:
      total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export async function updateProject(userId, projectId, data) {
  const project = await Project.findOne({ _id: projectId, owner: userId });
  if (!project) throw new AppError("Project not found", 404);

  const startDate =
    data.startDate === undefined ? project.startDate : data.startDate;
  const endDate = data.endDate === undefined ? project.endDate : data.endDate;
  if (startDate && endDate && startDate > endDate) {
    throw new AppError("endDate must be on or after startDate", 400);
  }

  Object.assign(project, data);
  try {
    await project.save();
  } catch (err) {
    if (err.code === 11000) {
      throw new AppError("A project with this name already exists", 409);
    }
    throw err;
  }
  return getProject(userId, projectId);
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

  const items = await withStats(userId, projects);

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
