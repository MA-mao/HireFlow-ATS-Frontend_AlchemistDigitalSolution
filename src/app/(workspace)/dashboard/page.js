"use client";

import Link from "next/link";
import { BriefcaseBusiness, CalendarCheck, CircleCheck, Timer, UserPlus } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { Avatar, Button, EmptyState, ErrorState, Skeleton, SkeletonList, StatusBadge } from "@/components/ui";
import { analyticsApi, USE_MOCK } from "@/services/api";
import { resetDb } from "@/services/mock/db";
import { useAsync } from "@/lib/useAsync";
import { useAuth } from "@/context/AuthContext";
import { stageById } from "@/lib/constants";
import { LATE_AFTER_DAYS, STATUSES } from "@/lib/status";
import { formatTime } from "@/lib/format";

function Funnel({ steps }) {
  const top = steps[0].count || 1;
  return (
    <ul className="space-y-4">
      {steps.map((step, i) => {
        const stage = stageById(step.stage);
        const fromPrevious = i > 0 && steps[i - 1].count ? Math.round((step.count / steps[i - 1].count) * 100) : null;
        return (
          <li key={step.stage}>
            <div className="mb-1.5 flex justify-between gap-2 text-sm">
              <span className="font-semibold">{stage.label}</span>
              <span className="text-muted">
                <strong className="text-ink">{step.count}</strong>
                {fromPrevious !== null && `, ${fromPrevious}% of previous`}
              </span>
            </div>
            <div className="flex h-8 justify-center rounded-md bg-canvas">
              <div className="animate-grow h-full rounded-md transition-[width] duration-500" style={{ width: `${(step.count / top) * 100}%`, background: stage.color, animationDelay: `${i * 0.15}s` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(() => analyticsApi.overview(), []);

  if (error) return <ErrorState error={error} onRetry={reload} />;

  const metrics = data && [
    { label: "Total active jobs", value: data.activeJobs, icon: BriefcaseBusiness, color: "bg-violet text-white" },
    { label: "New applicants this week", value: data.newApplicants, icon: UserPlus, color: "bg-coral text-onlight" },
    { label: "Average time to hire", value: data.avgTimeToHireDays === null ? "No data" : `${data.avgTimeToHireDays} days`, icon: Timer, note: "Application to offer", color: "bg-marigold text-onlight" },
    { label: "Upcoming interviews today", value: data.interviews.length, icon: CalendarCheck, color: "bg-sky text-white" },
  ];

  return (
    <>
      <PageHeader
        title={`Hello, ${user.name.split(" ")[0]}`}
        description="Here is where hiring stands today."
        action={USE_MOCK && (
          <Button variant="secondary" size="sm" onClick={() => { resetDb(); reload(); }}>Reset demo data</Button>
        )}
      />

      {loading ? (
        <div className="space-y-4">
          <SkeletonList count={4} className="h-28" wrapper="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({ label, value, icon: Icon, note, color }, i) => (
              <div key={label} className={`animate-rise relative overflow-hidden rounded-xl p-5 transition-transform hover:-translate-y-1 ${color}`} style={{ animationDelay: `${i * 0.1}s` }}>
                <Icon className="pointer-events-none absolute -bottom-5 -right-4 size-24 opacity-15" />
                <dt className="text-sm font-semibold">{label}</dt>
                <dd className="mt-3 font-display text-3xl font-extrabold">{value}</dd>
                {note && <p className="text-xs">{note}</p>}
              </div>
            ))}
          </dl>

          <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[3fr_2fr]">
            <section className="card p-5">
              <h2 className="text-lg font-bold">Conversion funnel</h2>
              <p className="mb-5 text-sm text-muted">{data.totalApplicants} applicants in total, {data.rejected} rejected.</p>
              {data.totalApplicants ? <Funnel steps={data.funnel} /> : <EmptyState title="No applicants yet">Share your career page to receive applications.</EmptyState>}
            </section>

            <div className="space-y-5">
            <section className="card h-fit p-5">
              <h2 className="mb-3 text-lg font-bold">Interviews today</h2>
              {data.interviews.length === 0 ? (
                <EmptyState icon={CalendarCheck} title="Nothing left today">Booked interviews for today will show here.</EmptyState>
              ) : (
                <ul className="divide-y divide-line">
                  {data.interviews.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 py-3">
                      <Avatar name={item.candidate} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{item.candidate}</p>
                        <p className="truncate text-sm text-muted">{item.jobTitle}, with {item.interviewer}</p>
                      </div>
                      <span className="text-sm font-bold text-brand">{formatTime(item.start)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card h-fit p-5">
              <h2 className="text-lg font-bold">Needs attention</h2>
              <p className="mb-3 text-sm text-muted">Waiting more than {LATE_AFTER_DAYS} days, or with a postponed interview.</p>
              {data.attention.length === 0 ? (
                <EmptyState icon={CircleCheck} title="All caught up">Nobody is waiting on a reply.</EmptyState>
              ) : (
                <ul className="divide-y divide-line">
                  {data.attention.map((item) => (
                    <li key={item.id}>
                      <Link href={`/jobs/${item.jobId}/board`} className="flex items-center gap-3 py-3 hover:opacity-80">
                        <Avatar name={item.name} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{item.name}</p>
                          <p className="truncate text-sm text-muted">{item.jobTitle}, {stageById(item.stage).label}</p>
                        </div>
                        <StatusBadge status={{ ...STATUSES[item.status], label: item.label }} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            </div>
          </div>
        </>
      )}
    </>
  );
}
