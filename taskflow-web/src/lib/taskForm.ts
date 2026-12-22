import type { Task, TaskInput } from "../types/api";
import { toInputDate } from "./dates";
import { parseTags, type TaskFormValues } from "../schemas/task.schemas";

export const emptyTaskFormValues: TaskFormValues = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  dueDate: "",
  tags: "",
};

export function taskToFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    description: task.description ?? "",
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate ? toInputDate(task.dueDate) : "",
    tags: task.tags.join(", "),
  };
}

export function toTaskPayload(values: TaskFormValues): TaskInput {
  return {
    title: values.title,
    description: values.description,
    status: values.status,
    priority: values.priority,
    dueDate: values.dueDate === "" ? null : values.dueDate,
    tags: parseTags(values.tags),
  };
}
