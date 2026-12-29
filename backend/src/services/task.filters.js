// src/services/task.filters.js
import { TASK_STATUS } from "../constants/task.constants.js";
import { escapeRegex } from "../utils/escapeRegex.js";

export function overdueCondition(now = new Date()) {
  return {
    dueDate: { $lt: now },
    status: { $ne: TASK_STATUS.COMPLETED },
  };
}

export function buildTaskFilter(userId, q, now = new Date()) {
  const filter = { owner: userId, isArchived: q.isArchived };

  if (q.status) filter.status = q.status;
  if (q.priority) filter.priority = q.priority;
  if (q.project) filter.project = q.project;
  if (q.tags?.length) filter.tags = { $all: q.tags };

  if (q.search) {
    const rx = new RegExp(escapeRegex(q.search), "i");
    filter.$or = [{ title: rx }, { description: rx }];
  }

  if (q.dueAfter || q.dueBefore) {
    filter.dueDate = {};
    if (q.dueAfter) filter.dueDate.$gte = q.dueAfter;
    if (q.dueBefore) filter.dueDate.$lte = q.dueBefore;
  }

  const overdue = overdueCondition(now);
  if (q.overdue === true) filter.$and = [overdue];
  if (q.overdue === false) filter.$nor = [overdue];

  return filter;
}
