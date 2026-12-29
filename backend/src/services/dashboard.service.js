import mongoose from "mongoose";
import { PROJECT_STATUS } from "../constants/project.constants.js";
import {
  PROJECT_REF,
  TASK_PRIORITY_VALUES,
  TASK_STATUS,
  TASK_STATUS_VALUES,
} from "../constants/task.constants.js";
import Project from "../models/project.model.js";
import { Task } from "../models/task.model.js";
import { withStats } from "./project.service.js";
import { overdueCondition } from "./task.filters.js";

const LIST_LIMIT = 5;
const TASK_SUMMARY_FIELDS = "title status priority dueDate project";

function startOfWeekUtc(date) {
  const start = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const daysSinceMonday = (start.getUTCDay() + 6) % 7;
  start.setUTCDate(start.getUTCDate() - daysSinceMonday);
  return start;
}

function countTasks(owner, now) {
  return Task.aggregate([
    { $match: { owner, isArchived: false } },
    {
      $facet: {
        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: "$priority", count: { $sum: 1 } } }],
        overdue: [{ $match: overdueCondition(now) }, { $count: "count" }],
      },
    },
  ]);
}

function countCompletedPerWeek(owner, since) {
  return Task.aggregate([
    {
      $match: {
        owner,
        status: TASK_STATUS.COMPLETED,
        completedAt: { $gte: since },
      },
    },
    {
      $group: {
        _id: {
          $dateTrunc: {
            date: "$completedAt",
            unit: "week",
            startOfWeek: "monday",
            timezone: "UTC",
          },
        },
        count: { $sum: 1 },
      },
    },
  ]);
}

function findUpcomingDeadlines(owner, now) {
  return Task.find({
    owner,
    isArchived: false,
    status: { $ne: TASK_STATUS.COMPLETED },
    dueDate: { $gte: now },
  })
    .sort({ dueDate: 1, _id: 1 })
    .limit(LIST_LIMIT)
    .select(TASK_SUMMARY_FIELDS)
    .populate(PROJECT_REF)
    .lean();
}

function findRecentTasks(owner) {
  return Task.find({ owner, isArchived: false })
    .sort({ updatedAt: -1, _id: -1 })
    .limit(LIST_LIMIT)
    .select(TASK_SUMMARY_FIELDS)
    .populate(PROJECT_REF)
    .lean();
}

function countProjects(owner) {
  return Project.aggregate([
    { $match: { owner, status: { $ne: PROJECT_STATUS.ARCHIVED } } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
}

async function findProjectProgress(userId, owner) {
  const projects = await Project.find({ owner, status: PROJECT_STATUS.ACTIVE })
    .sort({ createdAt: -1, _id: -1 })
    .limit(LIST_LIMIT)
    .select("name color")
    .lean();

  const withProgress = await withStats(userId, projects);
  return withProgress.map(({ _id, name, color, taskCount, completionPercentage }) => ({
    _id, name, color, taskCount, completionPercentage,
  }));
}

export async function getDashboard(userId, { weeks }) {
  const owner = new mongoose.Types.ObjectId(userId);
  const now = new Date();

  const firstWeek = startOfWeekUtc(now);
  firstWeek.setUTCDate(firstWeek.getUTCDate() - 7 * (weeks - 1));

  const [taskCounts, weekly, upcomingDeadlines, recentTasks, projectCounts, projectProgress] =
    await Promise.all([
      countTasks(owner, now),
      countCompletedPerWeek(owner, firstWeek),
      findUpcomingDeadlines(owner, now),
      findRecentTasks(owner),
      countProjects(owner),
      findProjectProgress(userId, owner),
    ]);

  const facet = taskCounts[0];
  const statusCounts = new Map(facet.byStatus.map(({ _id, count }) => [_id, count]));
  const priorityCounts = new Map(facet.byPriority.map(({ _id, count }) => [_id, count]));

  const tasksByStatus = TASK_STATUS_VALUES.map((status) => ({
    status,
    count: statusCounts.get(status) ?? 0,
  }));
  const tasksByPriority = TASK_PRIORITY_VALUES.map((priority) => ({
    priority,
    count: priorityCounts.get(priority) ?? 0,
  }));

  const weeklyCounts = new Map(
    weekly.map(({ _id, count }) => [_id.toISOString().slice(0, 10), count]),
  );
  const completedPerWeek = Array.from({ length: weeks }, (_, i) => {
    const start = new Date(firstWeek);
    start.setUTCDate(start.getUTCDate() + 7 * i);
    const weekStart = start.toISOString().slice(0, 10);
    return { weekStart, count: weeklyCounts.get(weekStart) ?? 0 };
  });

  const totalTasks = tasksByStatus.reduce((sum, status) => sum + status.count, 0);
  const completedTasks = statusCounts.get(TASK_STATUS.COMPLETED) ?? 0;
  const projectStatusCounts = new Map(projectCounts.map(({ _id, count }) => [_id, count]));
  const totalProjects = projectCounts.reduce((sum, project) => sum + project.count, 0);

  return {
    summary: {
      totalTasks,
      todoTasks: statusCounts.get(TASK_STATUS.TODO) ?? 0,
      inProgressTasks: statusCounts.get(TASK_STATUS.IN_PROGRESS) ?? 0,
      completedTasks,
      overdueTasks: facet.overdue[0]?.count ?? 0,
      completionPercentage:
        totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100),
      totalProjects,
      activeProjects: projectStatusCounts.get(PROJECT_STATUS.ACTIVE) ?? 0,
      completedProjects: projectStatusCounts.get(PROJECT_STATUS.COMPLETED) ?? 0,
    },
    tasksByStatus,
    tasksByPriority,
    completedPerWeek,
    upcomingDeadlines,
    recentTasks,
    projectProgress,
  };
}
