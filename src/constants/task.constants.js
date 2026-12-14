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

export const TASK_STATUS_VALUES = Object.values(TASK_STATUS);
export const TASK_PRIORITY_VALUES = Object.values(TASK_PRIORITY);
