import { Link } from "react-router";
import type { FetchState } from "../hooks/useFetch";

interface LoadStateProps {
  state: FetchState<unknown>;
  reload: () => void;
  noun: string;
  backTo: string;
  backLabel: string;
}

export function LoadState({
  state,
  reload,
  noun,
  backTo,
  backLabel,
}: LoadStateProps) {
  if (state.status === "loading") {
    return (
      <p role="status" className="text-gray-600">
        Loading {noun}…
      </p>
    );
  }
  if (state.status === "error" && state.statusCode === 404) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="font-medium">
          {noun[0].toUpperCase() + noun.slice(1)} not found
        </p>
        <Link
          to={backTo}
          className="mt-2 inline-block text-blue-600 hover:underline"
        >
          {backLabel}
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
  }
  return null;
}
