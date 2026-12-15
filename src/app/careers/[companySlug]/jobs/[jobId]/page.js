"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import PublicShell from "@/components/layout/PublicShell";
import ApplicationForm from "@/components/careers/ApplicationForm";
import { Button, Drawer, ErrorState, SkeletonList } from "@/components/ui";
import { publicApi } from "@/services/api";
import { useAsync } from "@/lib/useAsync";
import { formatSalary } from "@/lib/format";

export default function JobPage() {
  const { companySlug, jobId } = useParams();
  const { data, loading, error, reload } = useAsync(() => publicApi.job(companySlug, jobId), [companySlug, jobId]);
  const [applying, setApplying] = useState(false);
  const job = data?.job;

  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Link href={`/careers/${companySlug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">
          <ArrowLeft className="size-4" />All positions
        </Link>

        {loading && <div className="mt-6"><SkeletonList count={3} className="h-32" /></div>}
        {error && <div className="mt-6"><ErrorState error={error} onRetry={reload} /></div>}

        {job && (
          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
            <article className="card p-5 sm:p-8">
              <h1 className="text-3xl font-extrabold sm:text-4xl">{job.title}</h1>
              <p className="mt-4 text-lg leading-relaxed text-muted">{job.summary}</p>
              {[["What you will do", job.responsibilities], ["What we look for", job.requirements]].map(([heading, items]) =>
                items?.length ? (
                  <section key={heading} className="mt-8">
                    <h2 className="text-xl font-bold">{heading}</h2>
                    <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed marker:text-brand">
                      {items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </section>
                ) : null
              )}
            </article>

            <aside className="card h-fit p-5 lg:sticky lg:top-6">
              <dl className="space-y-3 text-sm">
                {[
                  ["Company", data.company.name],
                  ["Department", job.department],
                  ["Location", job.location],
                  ["Job type", `${job.workType}, ${job.employmentType}`],
                  ["Salary a year", formatSalary(job)],
                ].map(([term, value]) => (
                  <div key={term}>
                    <dt className="text-muted">{term}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <Button className="mt-5 w-full" size="lg" onClick={() => setApplying(true)}>Apply for this job</Button>
            </aside>
          </div>
        )}
      </div>

      {job && (
        <Drawer open={applying} onClose={() => setApplying(false)} title={`Apply: ${job.title}`} subtitle={data.company.name}>
          <ApplicationForm job={job} />
        </Drawer>
      )}
    </PublicShell>
  );
}
