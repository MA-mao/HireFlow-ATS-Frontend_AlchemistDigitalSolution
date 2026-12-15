"use client";

import { useDroppable } from "@dnd-kit/core";
import CandidateCard from "./CandidateCard";

export default function Column({ stage, applications, pendingIds, ...cardProps }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });

  return (
    <section ref={setNodeRef} aria-label={stage.label} className={`flex w-[78vw] max-w-72 shrink-0 snap-start flex-col rounded-xl border-t-4 p-2.5 transition-colors xl:w-auto xl:max-w-none xl:min-w-0 xl:flex-1 ${isOver ? "bg-brand-soft ring-2 ring-brand/40" : "bg-ink/5"}`} style={{ borderTopColor: stage.color }}>
      <h2 className="mb-2.5 flex items-center justify-between gap-2 px-1 text-sm font-bold">
        {stage.label}
        <span className="rounded-md bg-surface px-2 py-0.5 text-xs">{applications.length}</span>
      </h2>
      <ul className="min-h-24 flex-1 space-y-2.5">
        {applications.map((a) => (
          <CandidateCard key={a.id} application={a} pending={pendingIds.has(a.id)} {...cardProps} />
        ))}
        {applications.length === 0 && (
          <li className="rounded-lg border border-dashed border-ink/15 px-2 py-6 text-center text-xs text-muted">No candidates here</li>
        )}
      </ul>
    </section>
  );
}
