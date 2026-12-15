"use client";

import { useState } from "react";
import { Button, Field } from "@/components/ui";
import { availabilityApi } from "@/services/api";
import { useToast } from "@/context/ToastContext";

export default function SlotForm({ onSaved }) {
  const toast = useToast();
  const [values, setValues] = useState({ date: "", time: "10:00", duration: "45", status: "open", weeks: "1" });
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
    const start = new Date(`${values.date}T${values.time}`);
    if (!values.date) found.date = "Pick a date.";
    if (!values.time) found.time = "Pick a time.";
    else if (values.date && start <= new Date()) found.time = "Pick a future time.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    let added = 0;
    try {
      for (let week = 0; week < Number(values.weeks); week += 1) {
        const from = new Date(start);
        from.setDate(from.getDate() + week * 7);
        const to = new Date(from.getTime() + Number(values.duration) * 60000);
        await availabilityApi.create({ start: from.toISOString(), end: to.toISOString(), status: values.status });
        added += 1;
      }
      toast.success(values.status === "open" ? "Availability added." : "Time blocked.");
    } catch (error) {
      toast.error(added ? `${added} added, then: ${error.message}` : error.message);
    } finally {
      setSaving(false);
      if (added) onSaved();
    }
  };

  return (
    <form onSubmit={submit} noValidate className="card grid grid-cols-2 items-start gap-3 p-4 md:grid-cols-3 xl:grid-cols-[repeat(5,1fr)_auto]">
      <Field label="Date" error={errors.date}><input type="date" {...bind("date")} /></Field>
      <Field label="Start time" error={errors.time}><input type="time" {...bind("time")} /></Field>
      <Field label="Length">
        <select {...bind("duration")}>
          {[30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} minutes</option>)}
        </select>
      </Field>
      <Field label="Type">
        <select {...bind("status")}>
          <option value="open">Available</option>
          <option value="blocked">Blocked</option>
        </select>
      </Field>
      <Field label="Repeat">
        <select {...bind("weeks")}>
          <option value="1">Once</option>
          <option value="4">Weekly, 4 weeks</option>
          <option value="8">Weekly, 8 weeks</option>
        </select>
      </Field>
      <Button type="submit" loading={saving} className="self-end md:h-[42px] xl:mt-[26px] xl:self-start">Save slot</Button>
    </form>
  );
}
