export const TASK_STATUS = Object.freeze({
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
});

export const TASK_PRIORITY = Object.freeze({
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
});

// src/constants/task.constants.js (add)
export const PRIORITY_RANK = Object.freeze({
  [TASK_PRIORITY.LOW]: 1,
  [TASK_PRIORITY.MEDIUM]: 2,
  [TASK_PRIORITY.HIGH]: 3,
  [TASK_PRIORITY.URGENT]: 4,
});
export const MAX_SUBTASKS = 50;

export const TASK_STATUS_VALUES = Object.values(TASK_STATUS);
export const TASK_PRIORITY_VALUES = Object.values(TASK_PRIORITY);

export const PROJECT_REF = Object.freeze({
  path: "project",
  select: "name color",
});
