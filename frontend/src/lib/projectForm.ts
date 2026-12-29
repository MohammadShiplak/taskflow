import { DEFAULT_PROJECT_COLOR } from "../constants/project.constants";
import type { Project, ProjectInput } from "../types/api";
import { toInputDate } from "./dates";
import type { ProjectFormValues } from "../schemas/project.schemas";

export const emptyProjectFormValues: ProjectFormValues = {
  name: "",
  description: "",
  status: "not_started",
  startDate: "",
  endDate: "",
  color: DEFAULT_PROJECT_COLOR,
};

export const projectToFormValues = (p: Project): ProjectFormValues => ({
  name: p.name,
  description: p.description,
  status: p.status,
  startDate: p.startDate ? toInputDate(p.startDate) : "",
  endDate: p.endDate ? toInputDate(p.endDate) : "",
  color: p.color,
});

export const toProjectPayload = (v: ProjectFormValues): ProjectInput => ({
  name: v.name,
  description: v.description,
  status: v.status,
  startDate: v.startDate === "" ? null : v.startDate,
  endDate: v.endDate === "" ? null : v.endDate,
  color: v.color,
});
