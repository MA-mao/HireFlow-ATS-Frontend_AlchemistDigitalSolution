"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CalendarCheck, CalendarClock, Check } from "lucide-react";
import PublicShell from "@/components/layout/PublicShell";
import TrackForm from "@/components/careers/TrackForm";
import { Button, ErrorState, SkeletonList, StageBadge } from "@/components/ui";
import { buttonClass } from "@/lib/styles";
import { publicApi } from "@/services/api";
import { useAsync } from "@/lib/useAsync";
import { STAGES, stageById } from "@/lib/constants";
import { STATUSES } from "@/lib/status";
import { formatDate, formatDateTime } from "@/lib/format";

const PROGRESS = STAGES.filter((s) => s.id !== "rejected");

export default function TrackPage() {
  const { applicationId } = useParams();
  const { data, loading, error, reload } = useAsync(() => publicApi.track(applicationId), [applicationId]);

  const rejected = data?.stage === "rejected";
  const current = data ? PROGRESS.findIndex((s) => s.id === data.stage) : -1;
  const reachedAt = (stage) => data.stageHistory.findLast((h) => h.stage === stage)?.at;

  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        {loading && <SkeletonList count={3} />}
        {error && (
          <div className="space-y-6">
            <ErrorState error={error} onRetry={reload} />
            <TrackForm />
          </div>
        )}

        {data && (
          <div className="card p-5 sm:p-8">
            <p className="text-sm text-muted">Application {data.id}</p>
            <h1 className="mt-1 text-3xl font-extrabold">{data.jobTitle}</h1>
            <p className="text-muted">{data.company.name}. Applied on {formatDate(data.appliedAt)} by {data.name}.</p>
            <div className="mt-4"><StageBadge stage={data.stage} label={stageById(data.stage).public} /></div>

            {rejected ? (
              <p className="mt-6 rounded-lg bg-canvas p-4 leading-relaxed">
                Thank you for your time. The team has decided not to move forward with this application. You are welcome to apply for other positions.
              </p>
            ) : (
              <ol className="mt-8">
                {PROGRESS.map((stage, i) => {
                  const done = i < current;
                  const active = i === current;
                  return (
                    <li key={stage.id} className="relative flex gap-4 pb-7 last:pb-0" aria-current={active ? "step" : undefined}>
                      {i < PROGRESS.length - 1 && <span className={`absolute left-[15px] top-8 h-full w-0.5 ${done ? "bg-brand" : "bg-line"}`} />}
                      <span className={`relative grid size-8 shrink-0 place-items-center rounded-full border-2 ${done ? "border-brand bg-brand text-white" : active ? "border-marigold bg-marigold/20" : "border-line bg-surface"}`}>
                        {done && <Check className="size-4" />}
                        {active && <span className="size-2.5 rounded-full bg-marigold" />}
                      </span>
                      <div className="pt-1">
                        <p className={`font-semibold ${done || active ? "" : "text-muted"}`}>{stage.label}</p>
                        {(done || active) && reachedAt(stage.id) && <p className="text-sm text-muted">{formatDate(reachedAt(stage.id))}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            {data.interview && !rejected && (
              <p className="mt-6 flex items-start gap-3 rounded-lg bg-brand-soft p-4">
                <CalendarCheck className="size-5 shrink-0 text-brand" />
                <span>Interview booked for <strong>{formatDateTime(data.interview.start)}</strong> (your local time).</span>
              </p>
            )}

            {data.postponed && !data.interview && !rejected && (
              <p className="mt-6 flex items-start gap-3 rounded-lg p-4" style={{ background: `${STATUSES.postponed.color}1a` }}>
                <CalendarClock className="size-5 shrink-0" style={{ color: STATUSES.postponed.color }} />
                <span>Your interview has been postponed and we are sorry for the change. Please choose a new time below.</span>
              </p>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              {data.bookingToken && <Link href={`/schedule/${data.bookingToken}`} className={buttonClass()}>Choose an interview time</Link>}
              <Button variant="secondary" onClick={() => reload()}>Refresh status</Button>
              <Link href={`/careers/${data.company.slug}`} className={buttonClass("ghost")}>More positions</Link>
            </div>
          </div>
        )}
      </div>
    </PublicShell>
  );
}
