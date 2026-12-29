import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FormField } from "./FormField";
import { TextAreaField } from "./TextAreaField";
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_VALUES,
} from "../constants/project.constants";
import {
  projectFormSchema,
  type ProjectFormValues,
} from "../schemas/project.schemas";
import { getErrorMessage } from "../api/client";

interface ProjectFormProps {
  defaultValues: ProjectFormValues;
  submitLabel: string;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
  onCancel: () => void;
}

export function ProjectForm({
  defaultValues,
  submitLabel,
  onSubmit,
  onCancel,
}: ProjectFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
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
        label="Name"
        autoComplete="off"
        error={errors.name?.message}
        {...register("name")}
      />
      <TextAreaField
        label="Description"
        rows={4}
        error={errors.description?.message}
        {...register("description")}
      />

      <div className="space-y-1">
        <label
          htmlFor="project-status"
          className="block text-sm font-medium text-gray-700"
        >
          Status
        </label>
        <select
          id="project-status"
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
          {...register("status")}
        >
          {PROJECT_STATUS_VALUES.map((status) => (
            <option key={status} value={status}>
              {PROJECT_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Start date"
          type="date"
          error={errors.startDate?.message}
          {...register("startDate")}
        />
        <FormField
          label="Deadline"
          type="date"
          error={errors.endDate?.message}
          {...register("endDate")}
        />
      </div>

      <FormField
        label="Color"
        type="color"
        error={errors.color?.message}
        {...register("color")}
      />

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
