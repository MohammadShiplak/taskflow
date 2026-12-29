import { useNavigate, useParams } from "react-router";
import { updateProject } from "../api/projects.api";
import { LoadState } from "../components/LoadState";
import { ProjectForm } from "../components/ProjectForm";
import { useProject } from "../hooks/useProjects";
import { useToast } from "../hooks/useToast";
import { projectToFormValues, toProjectPayload } from "../lib/projectForm";

export default function EditProjectPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { state, reload } = useProject(id);

  if (state.status !== "success") {
    return (
      <LoadState
        state={state}
        reload={reload}
        noun="project"
        backTo="/projects"
        backLabel="Back to projects"
      />
    );
  }

  const project = state.data;
  return (
    <div className="project-form-page mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Edit project</h1>
      <ProjectForm
        defaultValues={projectToFormValues(project)}
        submitLabel="Save changes"
        onCancel={() => navigate(`/projects/${project._id}`)}
        onSubmit={async (values) => {
          await updateProject(project._id, toProjectPayload(values));
          toast.success("Project saved");
          navigate(`/projects/${project._id}`, { replace: true });
        }}
      />
    </div>
  );
}
