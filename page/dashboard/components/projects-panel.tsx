"use client";

import type { Dispatch, SetStateAction, SyntheticEvent } from "react";
import { FileText, Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PortfolioProject, ProjectDetailSection } from "@/constants/types";

import { DetailForm, ProjectForm } from "./project-forms";
import { projectToForm, sectionToForm } from "../lib/helpers";
import {
  emptyDetailForm,
  emptyProjectForm,
  type DetailFormState,
  type ProjectFormState,
} from "../types";

type ProjectsPanelProps = {
  detailForm: DetailFormState;
  detailSections: ProjectDetailSection[];
  isSavingDetail: boolean;
  isSavingProject: boolean;
  isDeletingDetail: boolean;
  isDeletingProject: boolean;
  isDetailsFetching: boolean;
  isProjectsFetching: boolean;
  projectForm: ProjectFormState;
  projects: PortfolioProject[];
  selectedProject?: PortfolioProject;
  selectedProjectId: number | null;
  setDetailForm: Dispatch<SetStateAction<DetailFormState>>;
  setProjectForm: Dispatch<SetStateAction<ProjectFormState>>;
  onDetailDelete: (sectionId?: number) => void;
  onDetailSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
  onProjectDelete: (projectId?: number) => void;
  onProjectSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
  onSelectProject: (projectId: number | null) => void;
};

export function ProjectsPanel({
  detailForm,
  detailSections,
  isSavingDetail,
  isSavingProject,
  isDeletingDetail,
  isDeletingProject,
  isDetailsFetching,
  isProjectsFetching,
  projectForm,
  projects,
  selectedProject,
  selectedProjectId,
  setDetailForm,
  setProjectForm,
  onDetailDelete,
  onDetailSubmit,
  onProjectDelete,
  onProjectSubmit,
  onSelectProject,
}: ProjectsPanelProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-6">
        <section className="rounded-lg border border-border/50 bg-secondary/25">
          <div className="flex items-center justify-between gap-3 border-b border-border/50 p-4">
            <h2 className="font-semibold">Projects</h2>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setProjectForm(emptyProjectForm);
                setDetailForm(emptyDetailForm);
              }}
            >
              <Plus className="h-4 w-4" />
              New
            </Button>
          </div>
          <div className="divide-y divide-border/40">
            {projects.map((project) => (
              <div
                key={project.id ?? project.slug}
                className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="font-medium">{project.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {project.category} / {project.tech_stack.join(", ")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setProjectForm(projectToForm(project));
                      onSelectProject(project.id ?? null);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onSelectProject(project.id ?? null)}
                  >
                    <FileText className="h-4 w-4" />
                    Details
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={isDeletingProject}
                    onClick={() => onProjectDelete(project.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
            {isProjectsFetching ? (
              <p className="p-4 text-sm text-muted-foreground">
                Loading projects...
              </p>
            ) : null}
          </div>
        </section>

        <section className="rounded-lg border border-border/50 bg-secondary/25">
          <div className="border-b border-border/50 p-4">
            <Label htmlFor="detail-project">Project Detail Page</Label>
            <Select
              value={selectedProjectId ? String(selectedProjectId) : undefined}
              onValueChange={(value) => onSelectProject(Number(value))}
            >
              <SelectTrigger id="detail-project" className="mt-2 w-full">
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem
                    key={project.id ?? project.slug}
                    value={String(project.id)}
                  >
                    {project.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="divide-y divide-border/40">
            {detailSections.map((section) => (
              <div
                key={section.id ?? section.title}
                className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="font-medium">{section.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {section.block_type} / {section.layout}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setDetailForm(sectionToForm(section))}
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={isDeletingDetail}
                    onClick={() => onDetailDelete(section.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
            {isDetailsFetching ? (
              <p className="p-4 text-sm text-muted-foreground">
                Loading detail sections...
              </p>
            ) : null}
            {!isDetailsFetching && detailSections.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">
                No detail sections for{" "}
                {selectedProject?.title ?? "this project"}.
              </p>
            ) : null}
          </div>
        </section>
      </div>

      <div className="space-y-6">
        <ProjectForm
          form={projectForm}
          setForm={setProjectForm}
          saving={isSavingProject}
          onSubmit={onProjectSubmit}
        />
        <DetailForm
          form={detailForm}
          setForm={setDetailForm}
          saving={isSavingDetail}
          hasProject={Boolean(selectedProjectId)}
          onSubmit={onDetailSubmit}
        />
      </div>
    </div>
  );
}
