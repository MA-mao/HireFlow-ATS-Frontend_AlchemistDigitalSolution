"use client";

import { useState } from "react";
import Link from "next/link";
import { BriefcaseBusiness, Plus } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import JobForm from "@/components/board/JobForm";
import { Button, Drawer, EmptyState, ErrorState, SkeletonList } from "@/components/ui";
import { buttonClass } from "@/lib/styles";
import { jobsApi } from "@/services/api";
import { useAsync } from "@/lib/useAsync";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export default function JobsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const { data: jobs, loading, error, reload } = useAsync(() => jobsApi.list(), []);
  const [creating, setCreating] = useState(false);
  const canManage = user.role !== "interviewer";

  const toggle = async (job) => {
    const status = job.status === "open" ? "closed" : "open";
    try {
      await jobsApi.update(job.id, { status });
      toast.success(status === "open" ? "Job reopened." : "Job closed.");
      reload({ silent: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const newButton = canManage && <Button onClick={() => setCreating(true)}><Plus className="size-4" />New job</Button>;

  return (
    <>
      <PageHeader title="Jobs and pipeline" description="Open a board to see candidates for that role." action={newButton} />
      {loading && <SkeletonList />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {jobs?.length === 0 && (
        <EmptyState icon={BriefcaseBusiness} title="No jobs yet" action={newButton}>Publish your first opening and it appears on your career page.</EmptyState>
      )}
      {jobs?.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {jobs.map((job) => (
            <li key={job.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-bold">{job.title}</h2>
                <span className={`rounded-md px-2 py-1 text-xs font-semibold capitalize ${job.status === "open" ? "bg-brand-soft text-brand-ink" : "bg-canvas text-muted"}`}>{job.status}</span>
              </div>
              <p className="mt-1 text-sm text-muted">{job.department}, {job.workType.toLowerCase()}</p>
              <p className="mt-3 flex-1 text-sm"><strong>{job.applicants}</strong> {job.applicants === 1 ? "applicant" : "applicants"}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/jobs/${job.id}/board`} className={buttonClass("primary", "sm")}>Open board</Link>
                {canManage && <Button variant="secondary" size="sm" onClick={() => toggle(job)}>{job.status === "open" ? "Close job" : "Reopen job"}</Button>}
              </div>
            </li>
          ))}
        </ul>
      )}
      <Drawer open={creating} onClose={() => setCreating(false)} title="New job">
        <JobForm onCreated={() => { setCreating(false); reload({ silent: true }); }} />
      </Drawer>
    </>
  );
}
