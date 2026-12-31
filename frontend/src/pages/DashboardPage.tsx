import { z } from "zod";
import { Link } from "react-router";
import { DistributionChart } from "../components/DistributionChart";
import { LoadState } from "../components/LoadState";
import { Panel } from "../components/Panel";
import { ProgressBar } from "../components/ProgressBar";
import { ProjectChip } from "../components/ProjectBadges";
import { SelectField } from "../components/SelectField";
import { SummaryCard } from "../components/SummaryCard";
import { PriorityBadge, StatusBadge } from "../components/TaskBadges";
import { TaskRow } from "../components/TaskRow";
import { WeeklyChart } from "../components/WeeklyChart";
import { PRIORITY_LABELS, STATUS_LABELS } from "../constants/task.constants";
import { useAuth } from "../hooks/useAuth";
import { useDashboard } from "../hooks/useDashboard";
import { usePatchSearchParams } from "../hooks/usePatchSearchParams";
import { formatDate } from "../lib/dates";
import { read } from "../lib/urlParams";
import type { TaskPriority, TaskStatus } from "../types/api";

const DEFAULT_PARAMS = { weeks: "8" };
const WEEK_OPTIONS = [4, 8, 12, 26] as const;
const weeksSchema = z.coerce
  .number()
  .refine((n) => (WEEK_OPTIONS as readonly number[]).includes(n));

const STATUS_BARS: Record<TaskStatus, string> = {
  todo: "bg-gray-400",
  in_progress: "bg-blue-500",
  completed: "bg-green-500",
};
const PRIORITY_BARS: Record<TaskPriority, string> = {
  low: "bg-slate-400",
  medium: "bg-yellow-400",
  high: "bg-orange-500",
  urgent: "bg-red-500",
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { searchParams, patchParams } = usePatchSearchParams(DEFAULT_PARAMS);
  const weeks = read(weeksSchema, searchParams.get("weeks")) ?? 8;
  const { state, reload } = useDashboard(weeks);

  const data = state.status === "error" ? null : state.data;
  if (!data) {
    return (
      <LoadState state={state} reload={reload} noun="dashboard"
        backTo="/tasks" backLabel="Go to tasks" />
    );
  }

  const isRefetching = state.status === "loading";
  const { summary } = data;

  return (
    <div className={`dashboard-page space-y-6 ${isRefetching ? "opacity-60" : ""}`} aria-busy={isRefetching}>
      <div className="dashboard-heading flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="tf-eyebrow">WORKSPACE OVERVIEW</span>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="mt-1 text-gray-600">Welcome back, {user?.name}. Here’s your workspace at a glance.</p>
        </div>
        <div className="w-44">
          <SelectField label="Period" value={String(weeks)}
            onChange={(value) => patchParams({ weeks: value })}>
            {WEEK_OPTIONS.map((count) => <option key={count} value={count}>Last {count} weeks</option>)}
          </SelectField>
        </div>
      </div>

      <section aria-labelledby="task-summary">
        <h2 id="task-summary" className="tf-section-title">Task summary</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <SummaryCard label="Total tasks" value={summary.totalTasks} to="/tasks" />
          <SummaryCard label="Pending" value={summary.todoTasks} to="/tasks?status=todo" />
          <SummaryCard label="In progress" value={summary.inProgressTasks} to="/tasks?status=in_progress" />
          <SummaryCard label="Completed" value={summary.completedTasks} to="/tasks?status=completed" />
          <SummaryCard label="Overdue" value={summary.overdueTasks} to="/tasks?overdue=true"
            tone={summary.overdueTasks > 0 ? "danger" : "default"} />
          <SummaryCard label="Completion" value={`${summary.completionPercentage}%`} to="/tasks?status=completed" />
        </ul>
      </section>

      <section aria-labelledby="project-summary">
        <h2 id="project-summary" className="tf-section-title">Project summary</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          <SummaryCard label="Total projects" value={summary.totalProjects} to="/projects" />
          <SummaryCard label="Active projects" value={summary.activeProjects} to="/projects?status=active" />
          <SummaryCard label="Completed projects" value={summary.completedProjects} to="/projects?status=completed" />
        </ul>
      </section>

      <h2 className="tf-section-title">Work insights</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <DistributionChart title="Tasks by status"
          items={data.tasksByStatus.map(({ status, count }) => ({
            label: STATUS_LABELS[status], count, barClass: STATUS_BARS[status],
          }))} />
        <DistributionChart title="Tasks by priority"
          items={data.tasksByPriority.map(({ priority, count }) => ({
            label: PRIORITY_LABELS[priority], count, barClass: PRIORITY_BARS[priority],
          }))} />
      </div>

      <WeeklyChart weeks={data.completedPerWeek} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Upcoming deadlines">
          {data.upcomingDeadlines.length === 0 ? (
            <p className="text-sm text-gray-600">No upcoming deadlines.</p>
          ) : (
            <ul className="divide-y">
              {data.upcomingDeadlines.map((task) => (
                <TaskRow key={task._id} task={task}>
                  {task.dueDate && <span>Due {formatDate(task.dueDate)}</span>}
                  <PriorityBadge priority={task.priority} />
                  {task.project && <ProjectChip project={task.project} />}
                </TaskRow>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent tasks">
          {data.recentTasks.length === 0 ? (
            <p className="text-sm text-gray-600">
              No tasks yet.{" "}
              <Link to="/tasks/new" className="text-blue-600 hover:underline">Create one</Link>
            </p>
          ) : (
            <ul className="divide-y">
              {data.recentTasks.map((task) => (
                <TaskRow key={task._id} task={task}>
                  <StatusBadge status={task.status} />
                  {task.project && <ProjectChip project={task.project} />}
                </TaskRow>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Project progress">
        {data.projectProgress.length === 0 ? (
          <p className="text-sm text-gray-600">
            No active projects.{" "}
            <Link to="/projects/new" className="text-blue-600 hover:underline">Create one</Link>
          </p>
        ) : (
          <ul className="space-y-4">
            {data.projectProgress.map((project) => (
              <li key={project._id} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <Link to={`/projects/${project._id}`} className="inline-flex items-center gap-2 font-medium hover:underline">
                    <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: project.color }} />
                    {project.name}
                  </Link>
                  <span className="text-gray-600">{project.completionPercentage}% · {project.taskCount} tasks</span>
                </div>
                <ProgressBar value={project.completionPercentage} label={`${project.name} completion`} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
