"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CircleCheck, Copy, FileText, Upload, X } from "lucide-react";
import { Button, Field } from "@/components/ui";
import { buttonClass } from "@/lib/styles";
import { publicApi } from "@/services/api";
import { useToast } from "@/context/ToastContext";
import { checkResume, isEmail, isPhone, isUrl } from "@/lib/validation";
import { formatBytes } from "@/lib/format";

const STEPS = ["Your details", "Work and cover note", "Resume"];

const validators = [
  (v) => ({
    name: v.name.trim().length < 3 && "Enter your full name.",
    email: !isEmail(v.email) && "Enter a valid email, such as name@example.com.",
    phone: !isPhone(v.phone) && "Enter a phone number with 7 to 15 digits.",
  }),
  (v) => ({
    portfolio: !isUrl(v.portfolio) && "Enter a full link, such as https://github.com/yourname.",
    coverNote: v.coverNote.trim().length < 30 && "Write at least 30 characters about why this role suits you.",
  }),
  (v) => ({ resume: checkResume(v.resume) }),
];

const initial = { name: "", email: "", phone: "", portfolio: "", coverNote: "", resume: null };

export default function ApplicationForm({ job }) {
  const toast = useToast();
  const fileInput = useRef(null);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [progress, setProgress] = useState(null);
  const [applicationId, setApplicationId] = useState(null);
  const sending = progress !== null;

  const update = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const bind = (key) => ({
    className: "field",
    value: values[key],
    "aria-invalid": Boolean(errors[key]),
    onChange: (event) => update(key, event.target.value),
  });

  const pickFile = (file) => {
    if (!file) return;
    const problem = checkResume(file);
    setValues((v) => ({ ...v, resume: problem ? null : file }));
    setErrors((e) => ({ ...e, resume: problem || undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = Object.fromEntries(Object.entries(validators[step](values)).filter(([, message]) => message));
    setErrors(found);
    if (Object.keys(found).length) return;
    if (step < STEPS.length - 1) return setStep(step + 1);

    const body = new FormData();
    Object.entries(values).forEach(([key, value]) => body.append(key, value));
    setProgress(0);
    try {
      const { id } = await publicApi.apply(job.id, body, setProgress);
      setApplicationId(id);
      toast.success("Application sent.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setProgress(null);
    }
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(applicationId);
      toast.success("Application ID copied.");
    } catch {
      toast.error("Copying is blocked. Select the ID and copy it.");
    }
  };

  if (applicationId) {
    return (
      <div className="py-8 text-center">
        <CircleCheck className="mx-auto size-12 text-brand" />
        <h3 className="mt-3 text-2xl font-bold">We have your application</h3>
        <p className="mt-2 text-muted">Keep this ID. You need it to check your status.</p>
        <p className="mx-auto mt-4 inline-flex items-center gap-3 rounded-lg bg-brand-soft px-4 py-2 text-lg font-bold">
          {applicationId}
          <button onClick={copyId} aria-label="Copy application ID"><Copy className="size-4" /></button>
        </p>
        <div className="mt-6"><Link href={`/track/${applicationId}`} className={buttonClass()}>Track application</Link></div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <ol className="grid grid-cols-3 gap-2">
        {STEPS.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined} className={`border-t-4 pt-2 text-xs font-semibold sm:text-sm ${i <= step ? "border-brand text-ink" : "border-line text-muted"}`}>
            {label}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div className="space-y-4">
          <Field label="Full name" error={errors.name}><input {...bind("name")} autoComplete="name" /></Field>
          <Field label="Email" error={errors.email}><input {...bind("email")} type="email" autoComplete="email" /></Field>
          <Field label="Phone" error={errors.phone}><input {...bind("phone")} type="tel" autoComplete="tel" placeholder="+92 300 1234567" /></Field>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <Field label="Portfolio or GitHub URL" error={errors.portfolio}><input {...bind("portfolio")} type="url" placeholder="https://github.com/yourname" /></Field>
          <Field label="Cover note" error={errors.coverNote} hint={`${values.coverNote.length} of 1500 characters`}>
            <textarea {...bind("coverNote")} rows={7} maxLength={1500} />
          </Field>
        </div>
      )}

      {step === 2 && (
        <div>
          <p className="mb-1.5 text-sm font-semibold">Resume</p>
          {values.resume ? (
            <div className="flex items-center gap-3 rounded-lg border border-line p-4">
              <FileText className="size-6 shrink-0 text-brand" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{values.resume.name}</p>
                <p className="text-sm text-muted">{formatBytes(values.resume.size)}</p>
              </div>
              <Button variant="ghost" size="sm" disabled={sending} aria-label="Remove resume" onClick={() => update("resume", null)}><X className="size-4" /></Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInput.current.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); pickFile(e.dataTransfer.files[0]); }}
              className={`w-full rounded-lg border-2 border-dashed px-4 py-10 text-center hover:border-brand hover:bg-brand-soft/40 ${errors.resume ? "border-danger" : "border-line"}`}
            >
              <Upload className="mx-auto mb-2 size-6 text-brand" />
              <span className="block font-semibold">Choose a file or drop it here</span>
              <span className="text-sm text-muted">PDF or DOCX, up to 5 MB</span>
            </button>
          )}
          <input ref={fileInput} type="file" accept=".pdf,.docx" className="hidden" onChange={(e) => { pickFile(e.target.files[0]); e.target.value = ""; }} />
          {errors.resume && <p role="alert" className="mt-1 text-sm text-danger">{errors.resume}</p>}

          {sending && (
            <div className="mt-4">
              <div className="h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
                <div className="h-full bg-brand transition-[width]" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-1 text-sm text-muted">Uploading, {progress}%</p>
            </div>
          )}
        </div>
      )}

      <div className="flex justify-between gap-3 pt-2">
        {step > 0 ? <Button variant="secondary" disabled={sending} onClick={() => setStep(step - 1)}>Back</Button> : <span />}
        <Button type="submit" loading={sending}>{step === STEPS.length - 1 ? "Send application" : "Continue"}</Button>
      </div>
    </form>
  );
}
