"use client";

import { useState } from "react";
import { Button, Field } from "@/components/ui";
import { jobsApi } from "@/services/api";
import { useToast } from "@/context/ToastContext";
import { WORK_TYPES } from "@/lib/constants";

const initial = { title: "", department: "", location: "", workType: "Remote", salaryMin: "", salaryMax: "", summary: "", requirements: "" };

export default function JobForm({ onCreated }) {
  const toast = useToast();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const found = {};
    ["title", "department", "location"].forEach((key) => {
      if (!values[key].trim()) found[key] = "This is required.";
    });
    if (!(Number(values.salaryMin) > 0)) found.salaryMin = "Enter a yearly amount.";
    if (!(Number(values.salaryMax) >= Number(values.salaryMin))) found.salaryMax = "Must be at least the minimum.";
    if (values.summary.trim().length < 20) found.summary = "Write at least 20 characters.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await jobsApi.create({
        ...values,
        salaryMin: Number(values.salaryMin),
        salaryMax: Number(values.salaryMax),
        currency: "USD",
        employmentType: "Full-time",
        requirements: values.requirements.split("\n").map((l) => l.trim()).filter(Boolean),
        responsibilities: [],
      });
      toast.success("Job published.");
      onCreated();
    } catch (error) {
      toast.error(error.message);
      setSaving(false);
    }
  };

  const bind = (key) => ({
    className: "field",
    value: values[key],
    "aria-invalid": Boolean(errors[key]),
    onChange: (e) => setValues({ ...values, [key]: e.target.value }),
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Field label="Job title" error={errors.title} className="sm:col-span-2"><input {...bind("title")} /></Field>
      <Field label="Department" error={errors.department}><input {...bind("department")} /></Field>
      <Field label="Location" error={errors.location}><input {...bind("location")} /></Field>
      <Field label="Job type" className="sm:col-span-2">
        <select {...bind("workType")}>{WORK_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      </Field>
      <Field label="Minimum salary (USD a year)" error={errors.salaryMin}><input {...bind("salaryMin")} type="number" inputMode="numeric" min="0" /></Field>
      <Field label="Maximum salary (USD a year)" error={errors.salaryMax}><input {...bind("salaryMax")} type="number" inputMode="numeric" min="0" /></Field>
      <Field label="Summary" error={errors.summary} className="sm:col-span-2"><textarea {...bind("summary")} rows={3} /></Field>
      <Field label="Requirements" hint="One per line" className="sm:col-span-2"><textarea {...bind("requirements")} rows={4} /></Field>
      <Button type="submit" loading={saving} className="sm:col-span-2">Publish job</Button>
    </form>
  );
}
