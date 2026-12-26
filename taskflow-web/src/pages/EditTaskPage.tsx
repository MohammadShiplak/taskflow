import { useNavigate, useParams } from "react-router";
import { updateTask } from "../api/tasks.api";
import { TaskForm } from "../components/TaskForm";
import { TaskLoadState } from "../components/TaskLoadState";
import { useTask } from "../hooks/useTask";
import { useToast } from "../hooks/useToast";
import { taskToFormValues, toTaskPayload } from "../lib/taskForm";

export default function EditTaskPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { state, reload } = useTask(id);

  if (state.status !== "success")
    return <TaskLoadState state={state} reload={reload} />;
  const task = state.task;

  return (
    <div className="task-form-page mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Edit task</h1>
      <TaskForm
        defaultValues={taskToFormValues(task)}
        submitLabel="Save changes"
        onCancel={() => navigate(`/tasks/${task._id}`)}
        onSubmit={async (values) => {
          await updateTask(task._id, toTaskPayload(values));
          toast.success("Task saved");
          navigate(`/tasks/${task._id}`, { replace: true });
        }}
      />
    </div>
  );
}
