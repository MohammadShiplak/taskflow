import { useState } from "react";
import { MAX_SUBTASKS } from "../constants/task.constants";
import type { Subtask } from "../types/api";

interface SubtaskSectionProps {
  subtasks: Subtask[];
  pending: boolean;
  onAdd: (title: string) => Promise<boolean>;
  onToggle: (subtask: Subtask) => void;
  onDelete: (subtask: Subtask) => void;
}

export function SubtaskSection({
  subtasks,
  pending,
  onAdd,
  onToggle,
  onDelete,
}: SubtaskSectionProps) {
  const [title, setTitle] = useState("");
  const done = subtasks.filter((s) => s.isCompleted).length;
  const isFull = subtasks.length >= MAX_SUBTASKS;
  const trimmed = title.trim();

  return (
    <section aria-labelledby="subtasks-heading" className="space-y-3">
      <h2 id="subtasks-heading" className="text-lg font-semibold">
        Subtasks {subtasks.length > 0 && `(${done}/${subtasks.length})`}
      </h2>

      {subtasks.length > 0 && (
        <progress
          value={done}
          max={subtasks.length}
          aria-label="Subtask progress"
          className="h-2 w-full"
        />
      )}

      <ul className="space-y-2">
        {subtasks.map((s) => (
          <li
            key={s._id}
            className="flex items-center justify-between gap-3 rounded-md border bg-white px-3 py-2"
          >
            <div className="flex items-center gap-2">
              <input
                id={`subtask-${s._id}`}
                type="checkbox"
                checked={s.isCompleted}
                disabled={pending}
                onChange={() => onToggle(s)}
              />
              <label
                htmlFor={`subtask-${s._id}`}
                className={
                  s.isCompleted ? "text-gray-500 line-through" : undefined
                }
              >
                {s.title}
              </label>
            </div>
            <button
              type="button"
              disabled={pending}
              onClick={() => onDelete(s)}
              aria-label={`Delete subtask ${s.title}`}
              className="text-sm text-red-600 hover:underline disabled:opacity-50"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      <form
        className="flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!trimmed) return;
          if (await onAdd(trimmed)) setTitle("");
        }}
      >
        <label htmlFor="new-subtask" className="sr-only">
          New subtask title
        </label>
        <input
          id="new-subtask"
          value={title}
          maxLength={200}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isFull}
          placeholder={
            isFull ? `Limit of ${MAX_SUBTASKS} reached` : "Add a subtask"
          }
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={pending || isFull || !trimmed}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Add
        </button>
      </form>
    </section>
  );
}
