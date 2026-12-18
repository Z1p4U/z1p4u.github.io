"use client";

import type { Dispatch, SetStateAction, SyntheticEvent } from "react";
import { Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ProfilePayload } from "@/constants/types";

import { TextField } from "./dashboard-field";

const stats = [
  { name: "years_experience", label: "Years" },
  { name: "clients_count", label: "Clients" },
  { name: "projects_count", label: "Projects" },
] as const;

const profileFields: {
  name: keyof Omit<ProfilePayload, (typeof stats)[number]["name"]>;
  label: string;
  required?: boolean;
  type?: "email";
}[] = [
  { name: "name", label: "Name", required: true },
  { name: "headline", label: "Headline", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone" },
  { name: "location", label: "Location" },
  { name: "availability", label: "Availability" },
  { name: "github_url", label: "GitHub URL" },
  { name: "linkedin_url", label: "LinkedIn URL" },
  { name: "cv_url", label: "CV URL" },
];

export function ProfilePanel({
  isFetching,
  isUpdating,
  profileForm,
  setProfileForm,
  onSubmit,
}: {
  isFetching: boolean;
  isUpdating: boolean;
  profileForm: ProfilePayload;
  setProfileForm: Dispatch<SetStateAction<ProfilePayload | null>>;
  onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-5 rounded-lg border border-border/50 bg-secondary/25 p-5 xl:grid-cols-2"
    >
      {profileFields.map(({ name, label, required, type }) => (
        <TextField
          key={name}
          label={label}
          type={type}
          required={required}
          value={profileForm[name]}
          onValueChange={(value) =>
            setProfileForm({ ...profileForm, [name]: value })
          }
        />
      ))}
      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ name, label }) => (
          <TextField
            key={name}
            label={label}
            type="number"
            value={profileForm[name]}
            onValueChange={(value) =>
              setProfileForm({ ...profileForm, [name]: Number(value) })
            }
          />
        ))}
      </div>
      <TextField
        label="Summary"
        className="xl:col-span-2"
        rows={4}
        required
        value={profileForm.summary}
        onValueChange={(summary) => setProfileForm({ ...profileForm, summary })}
      />
      <TextField
        label="Bio"
        className="xl:col-span-2"
        rows={5}
        value={profileForm.bio}
        onValueChange={(bio) => setProfileForm({ ...profileForm, bio })}
      />
      <div className="xl:col-span-2">
        <Button type="submit" disabled={isUpdating}>
          <Save className="h-4 w-4" />
          {isUpdating ? "Saving..." : "Save Profile"}
        </Button>
      </div>
      {isFetching ? (
        <p className="text-sm text-muted-foreground">Loading profile...</p>
      ) : null}
    </form>
  );
}
