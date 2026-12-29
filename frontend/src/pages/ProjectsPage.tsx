import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Link } from "react-router";
import { Pagination } from "../components/Pagination";
import { ProjectCard } from "../components/ProjectCard";
import { controlClass, SelectField } from "../components/SelectField";
import {
  PROJECT_SORT_LABELS,
  PROJECT_SORT_VALUES,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_VALUES,
} from "../constants/project.constants";
import { usePatchSearchParams } from "../hooks/usePatchSearchParams";
import { useProjects } from "../hooks/useProjects";
import { parseProjectParams } from "../lib/projectQuery";

const DEFAULT_PARAMS = { page: "1", sortBy: "createdAt", order: "desc" };

function ProjectGridSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading projects…</span>
      <ul
        aria-hidden="true"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {[0, 1, 2].map((i) => (
          <li
            key={i}
            className="h-40 animate-pulse rounded-lg border bg-gray-100"
          />
        ))}
      </ul>
    </div>
  );
}

export default function ProjectsPage() {
  const { searchParams, patchParams } = usePatchSearchParams(DEFAULT_PARAMS);
  const params = useMemo(
    () => parseProjectParams(searchParams),
    [searchParams],
  );
  const { state, reload } = useProjects(params);
  const searchRef = useRef<HTMLInputElement>(null);

  const data = state.status === "error" ? null : state.data;
  const meta = state.status === "success" ? state.data.meta : null;
  const isRefetching = state.status === "loading" && data !== null;

  useEffect(() => {
    if (searchRef.current) searchRef.current.value = params.search ?? "";
  }, [params.search]);

  useEffect(() => {
    if (meta && params.page > meta.totalPages) {
      patchParams(
        { page: String(meta.totalPages) },
        { keepPage: true, replace: true },
      );
    }
  }, [meta, params.page, patchParams]);

  const hasActiveFilters = Boolean(params.search || params.status);
  const clearFilters = () =>
    patchParams({ search: undefined, status: undefined });

  let content: ReactNode;
  if (state.status === "error") {
    content = (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-4"
      >
        <p className="text-red-800">{state.message}</p>
        <button
          type="button"
          onClick={reload}
          className="mt-3 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    );
  } else if (!data) {
    content = <ProjectGridSkeleton />;
  } else if (data.items.length === 0) {
    content = hasActiveFilters ? (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="font-medium">No projects match your filters</p>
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
        <p className="font-medium">You have no projects yet</p>
        <Link
          to="/projects/new"
          className="mt-2 inline-block text-blue-600 hover:underline"
        >
          Create your first project
        </Link>
      </div>
    );
  } else {
    content = (
      <div className="space-y-4">
        <ul
          aria-busy={isRefetching}
          className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${isRefetching ? "opacity-60" : ""}`}
        >
          {data.items.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              onDeleted={reload}
            />
          ))}
        </ul>
        <Pagination
          meta={data.meta}
          itemLabel="projects"
          onPageChange={(page) =>
            patchParams({ page: String(page) }, { keepPage: true })
          }
        />
      </div>
    );
  }

  return (
    <div className="project-management-page space-y-6">
      <div className="dashboard-heading flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p>Plan your work and track progress across projects.</p>
        </div>
        <Link
          to="/projects/new"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          New project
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
            patchParams({
              search: String(
                new FormData(e.currentTarget).get("search") ?? "",
              ).trim(),
            });
          }}
        >
          <label htmlFor="project-search" className="sr-only">
            Search projects
          </label>
          <input
            id="project-search"
            ref={searchRef}
            name="search"
            type="text"
            inputMode="search"
            maxLength={100}
            defaultValue={params.search ?? ""}
            placeholder="Search by name"
            className={controlClass}
          />
          <button
            type="submit"
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Search
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-3">
          <SelectField
            label="Status"
            value={params.status ?? ""}
            onChange={(v) => patchParams({ status: v })}
          >
            <option value="">All</option>
            {PROJECT_STATUS_VALUES.map((s) => (
              <option key={s} value={s}>
                {PROJECT_STATUS_LABELS[s]}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Sort by"
            value={params.sortBy}
            onChange={(v) => patchParams({ sortBy: v })}
          >
            {PROJECT_SORT_VALUES.map((f) => (
              <option key={f} value={f}>
                {PROJECT_SORT_LABELS[f]}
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
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm text-blue-600 hover:underline"
          >
            Clear filters
          </button>
        )}
      </section>

      <section aria-label="Project list">{content}</section>
    </div>
  );
}
