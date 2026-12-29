import { useNavigate } from "react-router";
import { createProject } from "../api/projects.api";
import { ProjectForm } from "../components/ProjectForm";
import { useToast } from "../hooks/useToast";
import {
  emptyProjectFormValues,
  toProjectPayload,
} from "../lib/projectForm";

export default function NewProjectPage() {
  const navigate = useNavigate();
  const toast = useToast();

  return (
    <div className="project-form-page mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">New project</h1>
      <ProjectForm
        defaultValues={emptyProjectFormValues}
        submitLabel="Create project"
        onCancel={() => navigate("/projects")}
        onSubmit={async (values) => {
          await createProject(toProjectPayload(values));
          toast.success("Project created");
          navigate("/projects", { replace: true });
        }}
      />
    </div>
  );
}
