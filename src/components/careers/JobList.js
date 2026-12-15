import Link from "next/link";
import { Briefcase, ChevronRight, MapPin } from "lucide-react";
import { formatSalary, timeAgo } from "@/lib/format";

export default function JobList({ jobs, slug }) {
  return (
    <ul className="card divide-y divide-line overflow-hidden">
      {jobs.map((job) => (
        <li key={job.id}>
          <Link href={`/careers/${slug}/jobs/${job.id}`} className="group flex items-center gap-4 px-4 py-5 hover:bg-brand-soft/50 sm:px-6">
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold group-hover:text-brand">{job.title}</h3>
              <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5"><Briefcase className="size-4" />{job.department}</span>
                <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" />{job.location}</span>
                <span>Posted {timeAgo(job.postedAt)}</span>
              </p>
              <p className="mt-2.5 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-md bg-brand-soft px-2 py-1 text-brand-ink">{job.workType}</span>
                <span className="rounded-md bg-marigold/20 px-2 py-1">{formatSalary(job)} a year</span>
              </p>
            </div>
            <ChevronRight className="size-5 shrink-0 text-muted group-hover:text-brand" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
