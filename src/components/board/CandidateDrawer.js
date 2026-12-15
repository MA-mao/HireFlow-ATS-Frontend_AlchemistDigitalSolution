"use client";

import { useEffect, useState } from "react";
import { Copy, Download, ExternalLink, Link2, Mail, Phone, Send } from "lucide-react";
import { Button, Drawer, ErrorState, Field, SkeletonList, Stars, StatusBadge } from "@/components/ui";
import { buttonClass } from "@/lib/styles";
import { applicationsApi } from "@/services/api";
import { useAsync } from "@/lib/useAsync";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { SCORE_FIELDS, STAGES } from "@/lib/constants";
import { formatBytes, formatDateTime, timeAgo } from "@/lib/format";
import { TEMPLATE_OPTIONS, buildEmail, suggestTemplate } from "@/lib/emailTemplates";
import { getStatus } from "@/lib/status";

const TABS = ["Profile", "Resume", "Scorecard", "Notes", "Email", "Activity"];

function Resume({ application }) {
  const { data: blob, loading, error, reload } = useAsync(() => applicationsApi.resume(application.id), [application.id]);
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!blob) return undefined;
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);

  if (loading) return <SkeletonList count={1} className="h-96" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  const isPdf = /\.pdf$/i.test(application.resume.name);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 truncate text-sm"><strong>{application.resume.name}</strong> <span className="text-muted">{formatBytes(application.resume.size)}</span></p>
        <div className="flex gap-2">
          {isPdf && url && <a href={url} target="_blank" rel="noreferrer" className={buttonClass("secondary", "sm")}><ExternalLink className="size-4" />Open</a>}
          {url && <a href={url} download={application.resume.name} className={buttonClass("primary", "sm")}><Download className="size-4" />Download</a>}
        </div>
      </div>
      {isPdf
        ? url && <iframe src={url} title={`Resume of ${application.name}`} className="h-[65vh] w-full rounded-lg border border-line" />
        : <p className="rounded-lg bg-canvas p-5 text-sm text-muted">Word documents cannot be previewed in the browser. Download the file to read it.</p>}
    </div>
  );
}

function Scorecards({ application, onSave }) {
  const { user } = useAuth();
  const mine = application.scorecards.find((s) => s.authorId === user.id);
  const [form, setForm] = useState({ technical: mine?.technical || 0, communication: mine?.communication || 0, problemSolving: mine?.problemSolving || 0, comment: mine?.comment || "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (SCORE_FIELDS.some((f) => !form[f.id])) return setError("Rate all three areas before saving.");
    setSaving(true);
    await onSave(() => applicationsApi.addScorecard(application.id, form), "Scorecard saved.");
    setSaving(false);
  };

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="rounded-xl border border-line p-4">
        <h3 className="font-bold">{mine ? "Update your scorecard" : "Your scorecard"}</h3>
        {SCORE_FIELDS.map((field) => (
          <div key={field.id} className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm">{field.label}</span>
            <Stars label={field.label} value={form[field.id]} onChange={(n) => { setForm({ ...form, [field.id]: n }); setError(""); }} />
          </div>
        ))}
        <Field label="Comment" className="mt-3"><textarea className="field" rows={3} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} /></Field>
        {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
        <Button type="submit" loading={saving} className="mt-3">Save scorecard</Button>
      </form>

      {application.scorecards.length === 0 && <p className="text-sm text-muted">No scorecards submitted yet.</p>}
      {application.scorecards.map((card) => (
        <article key={card.id} className="rounded-xl bg-canvas p-4">
          <p className="font-semibold">{card.author} <span className="text-sm font-normal text-muted">{timeAgo(card.at)}</span></p>
          {SCORE_FIELDS.map((f) => (
            <div key={f.id} className="mt-1 flex items-center justify-between gap-2 text-sm">{f.label}<Stars label={f.label} value={card[f.id]} /></div>
          ))}
          {card.comment && <p className="mt-2 text-sm">{card.comment}</p>}
        </article>
      ))}
    </div>
  );
}

function Notes({ application, onSave }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!text.trim()) return setError("Write a note first.");
    setSaving(true);
    const saved = await onSave(() => applicationsApi.addNote(application.id, text), "Note added.");
    if (saved) setText("");
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submit}>
        <Field label="Internal note" error={error} hint="Only your team can see this.">
          <textarea className="field" rows={3} value={text} onChange={(e) => { setText(e.target.value); setError(""); }} />
        </Field>
        <Button type="submit" loading={saving} className="mt-2">Add note</Button>
      </form>
      {application.notes.length === 0 && <p className="text-sm text-muted">No notes yet.</p>}
      <ul className="space-y-3">
        {[...application.notes].reverse().map((note) => (
          <li key={note.id} className="rounded-xl bg-canvas p-4">
            <p className="whitespace-pre-line text-sm">{note.text}</p>
            <p className="mt-2 text-xs text-muted">{note.author}, {timeAgo(note.at)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EmailTab({ application, jobTitle }) {
  const { user } = useAuth();
  const toast = useToast();
  const origin = window.location.origin;
  const [templateId, setTemplateId] = useState(() => suggestTemplate(application));

  const fill = (id) => buildEmail(id, {
    firstName: application.name.split(" ")[0],
    jobTitle,
    company: user.company.name,
    sender: user.name,
    bookingLink: `${origin}/schedule/${application.bookingToken}`,
    trackLink: `${origin}/track/${application.id}`,
    interviewTime: application.interview ? formatDateTime(application.interview.start) : "",
  });
  const [draft, setDraft] = useState(() => fill(templateId));

  const choose = (id) => {
    setTemplateId(id);
    setDraft(fill(id));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${draft.subject}\n\n${draft.body}`);
      toast.success("Email copied.");
    } catch {
      toast.error("Copying is blocked in this browser. Select the text and copy it.");
    }
  };

  const mailto = `mailto:${application.email}?subject=${encodeURIComponent(draft.subject)}&body=${encodeURIComponent(draft.body.replace(/\n/g, "\r\n"))}`;

  return (
    <div className="space-y-4">
      <Field label="Template" hint="Pick one, then edit the text before you send it.">
        <select className="field" value={templateId} onChange={(e) => choose(e.target.value)}>
          {TEMPLATE_OPTIONS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </Field>
      <Field label="Subject"><input className="field" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} /></Field>
      <Field label={`Message to ${application.email}`}>
        <textarea className="field" rows={14} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button onClick={copy}><Copy className="size-4" />Copy email</Button>
        <a href={mailto} className={buttonClass("secondary")}><Send className="size-4" />Open in email app</a>
      </div>
    </div>
  );
}

function PostponeInterview({ onConfirm }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!asking) {
    return <Button variant="secondary" size="sm" className="mt-3" onClick={() => setAsking(true)}>Postpone interview</Button>;
  }
  return (
    <div className="mt-3 rounded-lg border border-line bg-surface p-3">
      <p className="text-sm">This blocks the slot and lets the candidate pick a new time. Continue?</p>
      <div className="mt-2 flex gap-2">
        <Button size="sm" loading={busy} onClick={async () => { setBusy(true); await onConfirm(); setBusy(false); setAsking(false); }}>Yes, postpone</Button>
        <Button variant="ghost" size="sm" disabled={busy} onClick={() => setAsking(false)}>Keep it</Button>
      </div>
    </div>
  );
}

function Profile({ application, canMove, boardStage, onMove, onPostpone, onEmail }) {
  const toast = useToast();
  const status = getStatus(application);
  const canBook = ["screening", "interview"].includes(application.stage) && !application.interview;

  const copyLink = async () => {
    const link = `${window.location.origin}/schedule/${application.bookingToken}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Booking link copied.");
    } catch {
      window.prompt("Copy this booking link", link);
    }
  };

  return (
    <div className="space-y-5">
      {status && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg p-3 text-sm" style={{ background: `${status.color}14` }}>
          <StatusBadge status={status} />
          <span className="min-w-0 flex-1">{status.hint}</span>
          {canMove && status.key !== "rejected" && <Button variant="secondary" size="sm" onClick={onEmail}>Write email</Button>}
        </div>
      )}
      <div className="space-y-2 text-sm">
        <a className="flex items-center gap-2 break-all hover:text-brand" href={`mailto:${application.email}`}><Mail className="size-4 shrink-0" />{application.email}</a>
        <a className="flex items-center gap-2 hover:text-brand" href={`tel:${application.phone.replace(/\s/g, "")}`}><Phone className="size-4 shrink-0" />{application.phone}</a>
        <a className="flex items-center gap-2 break-all hover:text-brand" href={application.portfolio} target="_blank" rel="noreferrer"><Link2 className="size-4 shrink-0" />{application.portfolio}</a>
      </div>

      {canMove && (
        <Field label="Stage">
          <select className="field" value={boardStage || application.stage} onChange={(e) => onMove(application.id, e.target.value)}>
            {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </Field>
      )}

      <div>
        <h3 className="mb-1 font-bold">Cover note</h3>
        <p className="whitespace-pre-line text-sm leading-relaxed">{application.coverNote}</p>
      </div>

      {application.interview && (
        <div className="rounded-lg bg-brand-soft p-4 text-sm">
          <p>Interview on <strong>{formatDateTime(application.interview.start)}</strong> with {application.interview.interviewer}.</p>
          {canMove && new Date(application.interview.end) > new Date() && <PostponeInterview onConfirm={onPostpone} />}
        </div>
      )}

      {canMove && canBook && (
        <div className="rounded-xl border border-line p-4">
          <h3 className="font-bold">Interview booking</h3>
          <p className="mb-3 text-sm text-muted">Send this link so the candidate can pick a time.</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={copyLink}>Copy booking link</Button>
            <a href={`/schedule/${application.bookingToken}`} target="_blank" rel="noreferrer" className={buttonClass("secondary", "sm")}>Preview page</a>
          </div>
        </div>
      )}
    </div>
  );
}

function Details({ applicationId, boardStage, onChanged, jobTitle, ...props }) {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => applicationsApi.get(applicationId), [applicationId]);
  const [tab, setTab] = useState("Profile");

  // Reload when the stage changes on the board so the timeline stays current.
  useEffect(() => {
    if (!data || !boardStage || data.stage === boardStage) return undefined;
    const timer = setTimeout(() => reload({ silent: true }), 600);
    return () => clearTimeout(timer);
  }, [boardStage, data, reload]);

  const save = async (action, message) => {
    try {
      const updated = await action();
      setData(updated);
      onChanged(updated);
      toast.success(message);
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  const postpone = async () => {
    const done = await save(() => applicationsApi.postponeInterview(applicationId), "Interview postponed. The candidate can pick a new time.");
    if (done) setTab("Email");
  };

  if (loading) return <SkeletonList />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  // Interviewers do not email candidates, so they do not see that tab.
  const tabs = props.canMove ? TABS : TABS.filter((name) => name !== "Email");

  return (
    <>
      <div className="-mt-2 mb-5 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {tabs.map((name) => (
          <button key={name} role="tab" aria-selected={tab === name} onClick={() => setTab(name)} className={`border-b-2 px-3 py-2 text-sm font-semibold whitespace-nowrap ${tab === name ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"}`}>
            {name}
          </button>
        ))}
      </div>

      {tab === "Profile" && <Profile application={data} boardStage={boardStage} onPostpone={postpone} onEmail={() => setTab("Email")} {...props} />}
      {tab === "Resume" && <Resume application={data} />}
      {tab === "Scorecard" && <Scorecards application={data} onSave={save} />}
      {tab === "Notes" && <Notes application={data} onSave={save} />}
      {tab === "Email" && props.canMove && <EmailTab application={data} jobTitle={jobTitle} />}
      {tab === "Activity" && (
        <ol className="space-y-5 border-l-2 border-line pl-5">
          {[...data.activity].reverse().map((item) => (
            <li key={item.id} className="relative">
              <span className="absolute -left-[27px] top-1 size-3 rounded-full border-2 border-surface bg-brand" />
              <p className="text-sm font-semibold">{item.text}</p>
              <p className="text-xs text-muted">{item.by}, {formatDateTime(item.at)}</p>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

export default function CandidateDrawer({ applicationId, name, onClose, ...props }) {
  return (
    <Drawer open={Boolean(applicationId)} onClose={onClose} title={name || "Candidate profile"} subtitle={applicationId}>
      {applicationId && <Details key={applicationId} applicationId={applicationId} {...props} />}
    </Drawer>
  );
}
