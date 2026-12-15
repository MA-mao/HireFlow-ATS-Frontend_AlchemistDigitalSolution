"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Search, SearchX } from "lucide-react";
import PublicShell from "@/components/layout/PublicShell";
import JobList from "@/components/careers/JobList";
import { Button, EmptyState, ErrorState, Skeleton, SkeletonList } from "@/components/ui";
import { publicApi } from "@/services/api";
import { useAsync } from "@/lib/useAsync";
import { WORK_TYPES } from "@/lib/constants";

const SALARY_BANDS = [
  { value: "", label: "Any salary" },
  { value: "20000", label: "Pays 20k or more" },
  { value: "30000", label: "Pays 30k or more" },
  { value: "40000", label: "Pays 40k or more" },
];

const emptyFilters = { query: "", department: "", workType: "", salary: "" };

export default function CareerPage() {
  const { companySlug } = useParams();
  const { data, loading, error, reload } = useAsync(() => publicApi.careers(companySlug), [companySlug]);
  const [filters, setFilters] = useState(emptyFilters);
  const set = (key) => (event) => setFilters((f) => ({ ...f, [key]: event.target.value }));

  const departments = useMemo(() => [...new Set(data?.jobs.map((j) => j.department))].sort(), [data]);

  const jobs = useMemo(() => {
    if (!data) return [];
    const query = filters.query.trim().toLowerCase();
    return data.jobs.filter((job) =>
      (!query || `${job.title} ${job.department} ${job.location} ${job.summary}`.toLowerCase().includes(query)) &&
      (!filters.department || job.department === filters.department) &&
      (!filters.workType || job.workType === filters.workType) &&
      (!filters.salary || job.salaryMax >= Number(filters.salary))
    );
  }, [data, filters]);

  const filtered = Object.values(filters).some(Boolean);

  return (
    <PublicShell>
      <section className="bg-brand-dark text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          {loading ? (
            <div className="space-y-3"><Skeleton className="h-10 w-64 !bg-white/15" /><Skeleton className="h-5 w-96 max-w-full !bg-white/15" /></div>
          ) : data ? (
            <>
              <h1 className="text-4xl font-extrabold sm:text-5xl">Work at {data.company.name}</h1>
              <p className="mt-3 max-w-2xl text-lg text-white/75">{data.company.tagline}</p>
              {data.company.location && <p className="mt-2 text-sm text-white/60">{data.company.location}</p>}
            </>
          ) : (
            <h1 className="text-3xl font-bold">Careers</h1>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {loading && <SkeletonList />}
        {error && <ErrorState error={error} onRetry={reload} />}
        {data && (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <input type="search" className="field !pl-9" placeholder="Search by title or keyword" aria-label="Search jobs" value={filters.query} onChange={set("query")} />
              </div>
              <select className="field" aria-label="Department" value={filters.department} onChange={set("department")}>
                <option value="">All departments</option>
                {departments.map((d) => <option key={d}>{d}</option>)}
              </select>
              <select className="field" aria-label="Job type" value={filters.workType} onChange={set("workType")}>
                <option value="">All job types</option>
                {WORK_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <select className="field" aria-label="Salary range" value={filters.salary} onChange={set("salary")}>
                {SALARY_BANDS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
              </select>
            </div>

            <div className="my-4 flex min-h-9 items-center justify-between">
              <p className="text-sm text-muted" aria-live="polite">{jobs.length} open {jobs.length === 1 ? "position" : "positions"}</p>
              {filtered && <Button variant="ghost" size="sm" onClick={() => setFilters(emptyFilters)}>Clear filters</Button>}
            </div>

            {jobs.length > 0 ? (
              <JobList jobs={jobs} slug={companySlug} />
            ) : (
              <EmptyState icon={SearchX} title={data.jobs.length ? "No positions match" : "No open positions right now"}>
                {data.jobs.length ? "Try another keyword or clear the filters." : "Please check back soon."}
              </EmptyState>
            )}
          </>
        )}
      </div>
    </PublicShell>
  );
}
