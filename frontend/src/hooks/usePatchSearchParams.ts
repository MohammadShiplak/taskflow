import { useCallback } from "react";
import { useSearchParams } from "react-router";

// `defaults` must be a module-level constant (stable identity).
export function usePatchSearchParams(defaults: Record<string, string>) {
  const [searchParams, setSearchParams] = useSearchParams();

  const patchParams = useCallback(
    (
      patch: Record<string, string | undefined>,
      options: { keepPage?: boolean; replace?: boolean } = {},
    ) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined || value === "" || defaults[key] === value)
              next.delete(key);
            else next.set(key, value);
          }
          if (!options.keepPage) next.delete("page");
          return next;
        },
        { replace: options.replace },
      );
    },
    [setSearchParams, defaults],
  );

  return { searchParams, patchParams };
}
