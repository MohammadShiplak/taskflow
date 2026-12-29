import { useEffect, useReducer, useState } from "react";
import {
  getErrorMessage,
  getStatusCode,
  isRequestCancelled,
} from "../api/client";
import { getTask } from "../api/tasks.api";
import type { Task } from "../types/api";

export type TaskFetchState =
  | { status: "loading" }
  | { status: "success"; task: Task }
  | { status: "notFound" }
  | { status: "error"; error: string };

type Action =
  | { type: "FETCH_START" }
  | { type: "TASK_LOADED"; task: Task }
  | { type: "NOT_FOUND" }
  | { type: "FETCH_ERROR"; message: string };

function reducer(_state: TaskFetchState, action: Action): TaskFetchState {
  switch (action.type) {
    case "FETCH_START":
      return { status: "loading" };
    case "TASK_LOADED":
      return { status: "success", task: action.task };
    case "NOT_FOUND":
      return { status: "notFound" };
    case "FETCH_ERROR":
      return { status: "error", error: action.message };
  }
}

export function useTask(id: string) {
  const [state, dispatch] = useReducer(reducer, {
    status: "loading",
  } as TaskFetchState);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    dispatch({ type: "FETCH_START" });

    getTask(id, controller.signal)
      .then((task) => dispatch({ type: "TASK_LOADED", task }))
      .catch((err) => {
        if (isRequestCancelled(err)) return;
        if (getStatusCode(err) === 404) dispatch({ type: "NOT_FOUND" });
        else dispatch({ type: "FETCH_ERROR", message: getErrorMessage(err) });
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  return {
    state,
    replaceTask: (task: Task) => dispatch({ type: "TASK_LOADED", task }),
    reload: () => setReloadKey((k) => k + 1),
  };
}
