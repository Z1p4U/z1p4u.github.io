import type { Dispatch, SetStateAction, SyntheticEvent } from "react";
import { Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  emptyDetailForm,
  type DetailFormState,
  type ProjectFormState,
} from "../types";
import { CheckField, SelectField, TextField } from "./dashboard-field";

type FormProps<T> = {
  form: T;
  setForm: Dispatch<SetStateAction<T>>;
  saving: boolean;
  onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
};

export function ProjectForm({
  form,
  setForm,
  saving,
  onSubmit,
}: FormProps<ProjectFormState>) {
  function update(patch: Partial<ProjectFormState>) {
    setForm((current) => ({ ...current, ...patch }));
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-lg border border-border/50 bg-secondary/25 p-5"
    >
      <h2 className="mb-5 font-semibold">
        {form.id ? "Edit Project" : "Create Project"}
      </h2>
      <div className="grid gap-4">
        <TextField
          label="Title"
          required
          value={form.title}
          onValueChange={(title) => update({ title })}
        />
        <TextField
          label="Slug"
          placeholder="Auto-generated from title"
          value={form.slug}
          onValueChange={(slug) => update({ slug })}
        />
        <TextField
          label="Description"
          required
          rows={4}
          value={form.description}
          onValueChange={(description) => update({ description })}
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Category"
            required
            value={form.category}
            onValueChange={(category) => update({ category })}
          />
          <TextField
            label="Year"
            value={form.year}
            onValueChange={(year) => update({ year })}
          />
        </div>
        <TextField
          label="Source"
          value={form.source}
          onValueChange={(source) => update({ source })}
        />
        <TextField
          label="Project URL"
          value={form.project_url}
          onValueChange={(project_url) => update({ project_url })}
        />
        <TextField
          label="Repository URL"
          value={form.repository_url}
          onValueChange={(repository_url) => update({ repository_url })}
        />
        <TextField
          label="Image URL"
          value={form.image_url}
          onValueChange={(image_url) => update({ image_url })}
        />
        <TextField
          label="Tech Stack"
          value={form.tech_stack}
          placeholder="React, Laravel, MySQL"
          onValueChange={(tech_stack) => update({ tech_stack })}
        />
        <TextField
          label="Sort Order"
          type="number"
          value={form.sort_order}
          onValueChange={(sort_order) => update({ sort_order })}
        />
        <div className="grid grid-cols-2 gap-3">
          <CheckField
            label="Featured"
            checked={form.is_featured}
            onCheckedChange={(is_featured) => update({ is_featured })}
          />
          <CheckField
            label="Published"
            checked={form.is_published}
            onCheckedChange={(is_published) => update({ is_published })}
          />
        </div>
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : form.id ? "Update Project" : "Create Project"}
        </Button>
      </div>
    </form>
  );
}

const blockTypes = [
  "overview",
  "challenge",
  "contribution",
  "implementation",
  "result",
] as const;
const layouts = [
  "image_left",
  "image_right",
  "full_width",
  "text_only",
] as const;

export function DetailForm({
  form,
  setForm,
  saving,
  hasProject,
  onSubmit,
}: FormProps<DetailFormState> & { hasProject: boolean }) {
  function update(patch: Partial<DetailFormState>) {
    setForm((current) => ({ ...current, ...patch }));
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-lg border border-border/50 bg-secondary/25 p-5"
    >
      <h2 className="mb-5 font-semibold">
        {form.id ? "Edit Detail Block" : "Create Detail Block"}
      </h2>
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="Type"
            options={blockTypes}
            value={form.block_type}
            onValueChange={(block_type) => update({ block_type })}
          />
          <SelectField
            label="Layout"
            options={layouts}
            value={form.layout}
            onValueChange={(layout) => update({ layout })}
          />
        </div>
        <TextField
          label="Title"
          required
          value={form.title}
          onValueChange={(title) => update({ title })}
        />
        <TextField
          label="Body"
          required
          rows={6}
          value={form.body}
          onValueChange={(body) => update({ body })}
        />
        <TextField
          label="Image URL"
          value={form.image_url}
          onValueChange={(image_url) => update({ image_url })}
        />
        <TextField
          label="Image Alt"
          value={form.image_alt}
          onValueChange={(image_alt) => update({ image_alt })}
        />
        <TextField
          label="Caption"
          value={form.caption}
          onValueChange={(caption) => update({ caption })}
        />
        <TextField
          label="External URL"
          value={form.external_url}
          onValueChange={(external_url) => update({ external_url })}
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Sort Order"
            type="number"
            value={form.sort_order}
            onValueChange={(sort_order) => update({ sort_order })}
          />
          <CheckField
            label="Published"
            checked={form.is_published}
            onCheckedChange={(is_published) => update({ is_published })}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={!hasProject || saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : form.id ? "Update Block" : "Create Block"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setForm(emptyDetailForm)}
          >
            Reset
          </Button>
        </div>
      </div>
    </form>
  );
}
