import { useId, type ReactNode } from "react";

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="rounded-lg border bg-white p-4">
      <h2 id={id} className="font-semibold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
