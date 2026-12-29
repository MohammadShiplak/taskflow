import { useEffect, useId, useMemo, useRef, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { Pagination } from "../components/Pagination";
import { TaskItem } from "../components/TaskItem";
import {
  PAGE_SIZES,
  PRIORITY_LABELS,
  SORT_FIELD_VALUES,
  SORT_LABELS,
  STATUS_LABELS,
  TASK_PRIORITY_VALUES,
  TASK_STATUS_VALUES,
} from "../constants/task.constants";
import { useProjectOptions } from "../hooks/useProjects";
import { useTasks } from "../hooks/useTasks";
import { parseTaskParams } from "../lib/taskQuery";

const DEFAULT_PARAMS: Record<string, string> = {
  page: "1",
  limit: "10",
  sortBy: "createdAt",
  order: "desc",
};

const controlClass =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm";

function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={controlClass}
      >
        {children}
      </select>
    </div>
  );
}

function TaskListSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading tasks…</span>
      <ul aria-hidden="true" className="space-y-3">
        {[0, 1, 2].map((i) => (
          <li
            key={i}
            className="h-24 animate-pulse rounded-lg border bg-gray-100"
          />
        ))}
      </ul>
    </div>
  );
}

export default function TasksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const params = useMemo(() => parseTaskParams(searchParams), [searchParams]);
  const { status, items, meta, error, reload } = useTasks(params);
  const projects = useProjectOptions();
  const projectOptions =
    projects.state.status === "success" ? projects.state.data : [];
  const searchRef = useRef<HTMLInputElement>(null);

  function patchParams(
    patch: Record<string, string | undefined>,
    options: { keepPage?: boolean } = {},
  ) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [key, value] of Object.entries(patch)) {
        if (
          value === undefined ||
          value === "" ||
          DEFAULT_PARAMS[key] === value
        ) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      if (!options.keepPage) next.delete("page");
      return next;
    });
  }

  // Keep the (uncontrolled) search box in sync when the URL changes externally.
  useEffect(() => {
    if (searchRef.current) searchRef.current.value = params.search ?? "";
  }, [params.search]);

  // If the URL asks for a page past the end (typed by hand, or last item deleted), clamp it.
  useEffect(() => {
    if (status === "success" && meta && params.page > meta.totalPages) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (meta.totalPages === 1) next.delete("page");
          else next.set("page", String(meta.totalPages));
          return next;
        },
        { replace: true },
      );
    }
  }, [status, meta, params.page, setSearchParams]);

  const hasActiveFilters = Boolean(
    params.search ||
    params.status ||
    params.priority ||
    params.project ||
    params.overdue ||
    params.isArchived,
  );

  const clearFilters = () =>
    patchParams({
      search: undefined,
      status: undefined,
      priority: undefined,
      project: undefined,
      overdue: undefined,
      isArchived: undefined,
    });

  const showSkeleton = status === "loading" && items.length === 0;
  const isRefetching = status === "loading" && items.length > 0;

  let content: ReactNode;
  if (status === "error") {
    content = (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-4"
      >
        <p className="text-red-800">{error}</p>
        <button
          type="button"
          onClick={reload}
          className="mt-3 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    );
  } else if (showSkeleton) {
    content = <TaskListSkeleton />;
  } else if (items.length === 0) {
    content = hasActiveFilters ? (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="font-medium">No tasks match your filters</p>
        <button
          type="button"
          onClick={clearFilters}
          className="mt-2 text-blue-600 hover:underline"
        >
          Clear filters
        </button>
      </div>
    ) : (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="font-medium">You have no tasks yet</p>
        <p className="mt-1 text-sm text-gray-600">
          Creating tasks arrives in the next step.
        </p>
      </div>
    );
  } else {
    content = (
      <div className="space-y-4">
        <ul
          aria-busy={isRefetching}
          className={`space-y-3 ${isRefetching ? "opacity-60" : ""}`}
        >
          {items.map((task) => (
            <TaskItem key={task._id} task={task} onDeleted={reload} />
          ))}
        </ul>
        {meta && (
          <Pagination
            meta={meta}
            onPageChange={(page) =>
              patchParams({ page: String(page) }, { keepPage: true })
            }
          />
        )}
      </div>
    );
  }

  return (
    <div className="task-management-page space-y-6">
      <div className="dashboard-heading flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p>Stay on top of your work, priorities, and deadlines.</p>
        </div>
        <Link
          to="/tasks/new"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add task
        </Link>
      </div>

      <section
        aria-label="Filters"
        className="space-y-4 rounded-lg border bg-white p-4"
      >
        <form
          role="search"
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const value = String(
              new FormData(e.currentTarget).get("search") ?? "",
            ).trim();
            patchParams({ search: value });
          }}
        >
          <label htmlFor="task-search" className="sr-only">
            Search tasks
          </label>
          <input
            id="task-search"
            ref={searchRef}
            name="search"
            type="text"
            inputMode="search"
            maxLength={100}
            defaultValue={params.search ?? ""}
            placeholder="Search title or description"
            className={controlClass}
          />
          <button
            type="submit"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Search
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <SelectField
            label="Status"
            value={params.status ?? ""}
            onChange={(v) => patchParams({ status: v })}
          >
            <option value="">All</option>
            {TASK_STATUS_VALUES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </SelectField>

          <SelectField
            label="Priority"
            value={params.priority ?? ""}
            onChange={(v) => patchParams({ priority: v })}
          >
            <option value="">All</option>
            {TASK_PRIORITY_VALUES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </SelectField>

          <SelectField
            label="Project"
            value={params.project ?? ""}
            onChange={(v) => patchParams({ project: v })}
          >
            <option value="">All</option>
            {projectOptions.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
            {params.project &&
              !projectOptions.some((p) => p._id === params.project) && (
                <option value={params.project}>Selected project</option>
              )}
          </SelectField>

          <SelectField
            label="Sort by"
            value={params.sortBy}
            onChange={(v) => patchParams({ sortBy: v })}
          >
            {SORT_FIELD_VALUES.map((f) => (
              <option key={f} value={f}>
                {SORT_LABELS[f]}
              </option>
            ))}
          </SelectField>

          <SelectField
            label="Order"
            value={params.order}
            onChange={(v) => patchParams({ order: v })}
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </SelectField>

          <SelectField
            label="Per page"
            value={String(params.limit)}
            onChange={(v) => patchParams({ limit: v })}
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </SelectField>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={params.overdue === true}
              onChange={(e) =>
                patchParams({ overdue: e.target.checked ? "true" : undefined })
              }
            />
            Overdue only
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={params.isArchived === true}
              onChange={(e) =>
                patchParams({
                  isArchived: e.target.checked ? "true" : undefined,
                })
              }
            />
            Archived only
          </label>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-blue-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      <section aria-label="Task list">{content}</section>
    </div>
  );
}
