import { useNavigate } from "react-router";
import { createTask } from "../api/tasks.api";
import { TaskForm } from "../components/TaskForm";
import { useToast } from "../hooks/useToast";
import { emptyTaskFormValues, toTaskPayload } from "../lib/taskForm";

export default function NewTaskPage() {
  const navigate = useNavigate();
  const toast = useToast();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">New task</h1>
      <TaskForm
        defaultValues={emptyTaskFormValues}
        submitLabel="Create task"
        onCancel={() => navigate("/tasks")}
        onSubmit={async (values) => {
          const task = await createTask(toTaskPayload(values));
          toast.success("Task created");
          navigate(`/tasks/${task._id}`, { replace: true });
        }}
      />
    </div>
  );
}
