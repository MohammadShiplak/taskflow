import { useEffect, useReducer, useState } from "react";
import {
  getErrorMessage,
  getStatusCode,
  isRequestCancelled,
} from "../api/client";

export type FetchState<T> =
  | { status: "loading"; data: T | null } // data = previous result while refetching
  | { status: "success"; data: T }
  | { status: "error"; message: string; statusCode?: number };

type FetchAction<T> =
  | { type: "START" }
  | { type: "SUCCESS"; data: T }
  | { type: "ERROR"; message: string; statusCode?: number };

function reducer<T>(
  state: FetchState<T>,
  action: FetchAction<T>,
): FetchState<T> {
  switch (action.type) {
    case "START":
      return {
        status: "loading",
        data: state.status === "error" ? null : state.data,
      };
    case "SUCCESS":
      return { status: "success", data: action.data };
    case "ERROR":
      return {
        status: "error",
        message: action.message,
        statusCode: action.statusCode,
      };
  }
}

// `fetcher` MUST be stable (useCallback): it is the effect's dependency.
export function useFetch<T>(fetcher: (signal: AbortSignal) => Promise<T>) {
  const initial: FetchState<T> = { status: "loading", data: null };
  const [state, dispatch] = useReducer(reducer<T>, initial);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    dispatch({ type: "START" });

    fetcher(controller.signal)
      .then((data) => dispatch({ type: "SUCCESS", data }))
      .catch((err) => {
        if (isRequestCancelled(err)) return;
        dispatch({
          type: "ERROR",
          message: getErrorMessage(err),
          statusCode: getStatusCode(err),
        });
      });

    return () => controller.abort();
  }, [fetcher, reloadKey]);

  return {
    state,
    setData: (data: T) => dispatch({ type: "SUCCESS", data }),
    reload: () => setReloadKey((k) => k + 1),
  };
}
