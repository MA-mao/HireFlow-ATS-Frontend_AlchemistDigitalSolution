"use client";

import { useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { Avatar, Button, ErrorState, Field, SkeletonList } from "@/components/ui";
import { teamApi } from "@/services/api";
import { useAsync } from "@/lib/useAsync";
import { useToast } from "@/context/ToastContext";
import { ROLES } from "@/lib/constants";
import { isEmail } from "@/lib/validation";

const initial = { name: "", email: "", password: "", role: "recruiter" };

export default function TeamPage() {
  const toast = useToast();
  const { data: members, loading, error, reload } = useAsync(() => teamApi.list(), []);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const bind = (key) => ({
    className: "field",
    value: values[key],
    "aria-invalid": Boolean(errors[key]),
    onChange: (e) => setValues({ ...values, [key]: e.target.value }),
  });

  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    if (values.name.trim().length < 3) found.name = "Enter their full name.";
    if (!isEmail(values.email)) found.email = "Enter a valid email.";
    if (values.password.length < 8) found.password = "Use at least 8 characters.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await teamApi.add(values);
      toast.success(`${values.name} added to the team.`);
      setValues(initial);
      reload({ silent: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Team" description="Add recruiters and interviewers to this company." />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
        <div>
          {loading && <SkeletonList />}
          {error && <ErrorState error={error} onRetry={reload} />}
          {members && (
            <ul className="card divide-y divide-line">
              {members.map((m) => (
                <li key={m.id} className="flex items-center gap-3 p-4">
                  <Avatar name={m.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{m.name}</p>
                    <p className="truncate text-sm text-muted">{m.email}</p>
                  </div>
                  <span className="rounded-md bg-brand-soft px-2 py-1 text-xs font-semibold text-brand-ink">{ROLES[m.role]}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form onSubmit={submit} noValidate className="card h-fit space-y-4 p-5">
          <h2 className="text-lg font-bold">Add a member</h2>
          <Field label="Full name" error={errors.name}><input {...bind("name")} /></Field>
          <Field label="Email" error={errors.email}><input {...bind("email")} type="email" /></Field>
          <Field label="Temporary password" error={errors.password}><input {...bind("password")} type="password" autoComplete="new-password" /></Field>
          <Field label="Role">
            <select {...bind("role")}>{Object.entries(ROLES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
          </Field>
          <Button type="submit" loading={saving} className="w-full">Add member</Button>
        </form>
      </div>
    </>
  );
}
