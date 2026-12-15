"use client";

import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui";
import { publicApi } from "@/services/api";
import { useAsync } from "@/lib/useAsync";
import { formatSalary } from "@/lib/format";

const SLUG = "northwind-labs";
const ACCENTS = ["var(--color-coral)", "var(--color-violet)", "var(--color-sky)"];

export default function OpenRoles() {
  const { data, loading, error } = useAsync(() => publicApi.careers(SLUG), []);

  if (error || data?.jobs.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-3xl font-extrabold">Open roles at Northwind Labs</h2>
          <p className="mt-1 text-muted">A sample company career page running on HireFlow.</p>
        </div>
        <Link href={`/careers/${SLUG}`} className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
          View all positions<ArrowRight className="size-4" />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {loading && [0, 1, 2].map((i) => <Skeleton key={i} className="h-44 w-full" />)}
        {data?.jobs.slice(0, 3).map((job, i) => (
          <Link key={job.id} href={`/careers/${SLUG}/jobs/${job.id}`} className="card border-t-4 p-5 transition hover:-translate-y-1 hover:shadow-lg" style={{ borderTopColor: ACCENTS[i] }}>
            <h3 className="text-xl font-bold">{job.title}</h3>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted"><MapPin className="size-4" />{job.location}</p>
            <p className="mt-3 text-sm leading-relaxed">{job.summary}</p>
            <p className="mt-4 text-sm font-bold">{job.workType}, {formatSalary(job)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
