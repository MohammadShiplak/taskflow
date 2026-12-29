import { zodResolver } from "@hookform/resolvers/zod";
import { useId, type ComponentProps } from "react";
import { useForm } from "react-hook-form";
import { getErrorMessage } from "../api/client";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  TASK_PRIORITY_VALUES,
  TASK_STATUS_VALUES,
} from "../constants/task.constants";
import { useProjectOptions } from "../hooks/useProjects";
import { taskFormSchema, type TaskFormValues } from "../schemas/task.schemas";
import { FormField } from "./FormField";
import { TextAreaField } from "./TextAreaField";

function Select({
  label,
  children,
  ...props
}: { label: string } & ComponentProps<"select">) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <select
        id={id}
        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

interface TaskFormProps {
  defaultValues: TaskFormValues;
  submitLabel: string;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  onCancel: () => void;
}

export function TaskForm({
  defaultValues,
  submitLabel,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const projects = useProjectOptions();
  const projectOptions =
    projects.state.status === "success" ? projects.state.data : [];
  const missingDefault =
    defaultValues.project !== "" &&
    !projectOptions.some((p) => p._id === defaultValues.project);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues,
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (err) {
      setError("root.server", { message: getErrorMessage(err) });
    }
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {errors.root?.server && (
        <p
          role="alert"
          className="rounded-md bg-red-50 p-3 text-sm text-red-700"
        >
          {errors.root.server.message}
        </p>
      )}

      <FormField
        label="Title"
        autoComplete="off"
        error={errors.title?.message}
        {...register("title")}
      />
      <TextAreaField
        label="Description"
        rows={4}
        error={errors.description?.message}
        {...register("description")}
      />

      {projects.state.status === "success" ? (
        <Select label="Project" {...register("project")}>
          <option value="">No project</option>
          {projectOptions.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
          {missingDefault && (
            <option value={defaultValues.project}>Current project</option>
          )}
        </Select>
      ) : projects.state.status === "error" ? (
        <p role="alert" className="text-sm text-red-700">
          Couldn't load projects.{" "}
          <button
            type="button"
            onClick={projects.reload}
            className="underline"
          >
            Retry
          </button>
        </p>
      ) : (
        <p role="status" className="text-sm text-gray-500">
          Loading projects…
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Status" {...register("status")}>
          {TASK_STATUS_VALUES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </Select>
        <Select label="Priority" {...register("priority")}>
          {TASK_PRIORITY_VALUES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Due date"
          type="date"
          error={errors.dueDate?.message}
          {...register("dueDate")}
        />
        <FormField
          label="Tags (comma-separated)"
          placeholder="work, urgent"
          autoComplete="off"
          error={errors.tags?.message}
          {...register("tags")}
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {isSubmitting ? "Saving…" : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-100"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
