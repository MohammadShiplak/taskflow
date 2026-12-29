import { Link } from "react-router";
import type { TaskFetchState } from "../hooks/useTask";

export function TaskLoadState({
  state,
  reload,
}: {
  state: TaskFetchState;
  reload: () => void;
}) {
  if (state.status === "loading") {
    return (
      <p role="status" className="text-gray-600">
        Loading task…
      </p>
    );
  }
  if (state.status === "notFound") {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="font-medium">Task not found</p>
        <Link
          to="/tasks"
          className="mt-2 inline-block text-blue-600 hover:underline"
        >
          Back to tasks
        </Link>
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 p-4"
      >
        <p className="text-red-800">{state.error}</p>
        <button
          type="button"
          onClick={reload}
          className="mt-3 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    );
  }
  return null;
}
