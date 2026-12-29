import { useEffect, useReducer, useState } from "react";
import { getErrorMessage, isRequestCancelled } from "../api/client";
import { listTasks } from "../api/tasks.api";
import type { ListTasksParams, PaginationMeta, Task } from "../types/api";

interface TasksState {
  status: "loading" | "success" | "error";
  items: Task[];
  meta: PaginationMeta | null;
  error: string | null;
}

type TasksAction =
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; items: Task[]; meta: PaginationMeta }
  | { type: "FETCH_ERROR"; message: string };

const initialState: TasksState = {
  status: "loading",
  items: [],
  meta: null,
  error: null,
};

function tasksReducer(state: TasksState, action: TasksAction): TasksState {
  switch (action.type) {
    case "FETCH_START":
      return { ...state, status: "loading", error: null };
    case "FETCH_SUCCESS":
      return {
        status: "success",
        items: action.items,
        meta: action.meta,
        error: null,
      };
    case "FETCH_ERROR":
      return { ...state, status: "error", error: action.message };
  }
}

export function useTasks(params: ListTasksParams) {
  const [state, dispatch] = useReducer(tasksReducer, initialState);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    dispatch({ type: "FETCH_START" });

    listTasks(params, controller.signal)
      .then(({ items, meta }) =>
        dispatch({ type: "FETCH_SUCCESS", items, meta }),
      )
      .catch((err) => {
        if (isRequestCancelled(err)) return;
        dispatch({ type: "FETCH_ERROR", message: getErrorMessage(err) });
      });

    return () => controller.abort();
  }, [params, reloadKey]);

  return { ...state, reload: () => setReloadKey((k) => k + 1) };
}
