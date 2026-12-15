"use client";

import { useDraggable } from "@dnd-kit/core";
import { CalendarCheck, GripVertical, Star } from "lucide-react";
import { Avatar, StatusBadge } from "@/components/ui";
import { SCORE_FIELDS, STAGES } from "@/lib/constants";
import { formatDateTime, timeAgo } from "@/lib/format";
import { getStatus } from "@/lib/status";

export function averageScore(scorecards) {
  if (!scorecards.length) return null;
  const total = scorecards.reduce((sum, card) => sum + SCORE_FIELDS.reduce((s, f) => s + card[f.id], 0), 0);
  return (total / (scorecards.length * SCORE_FIELDS.length)).toFixed(1);
}

export function CardBody({ application }) {
  const score = averageScore(application.scorecards);
  const status = getStatus(application);
  return (
    <div className="flex items-start gap-3">
      <span className="xl:hidden 2xl:block"><Avatar name={application.name} className="size-8 text-xs" /></span>
      <div className="min-w-0 flex-1">
        <p className="break-words font-semibold leading-snug">{application.name}</p>
        <p className="text-xs text-muted">Applied {timeAgo(application.appliedAt)}</p>
        {status && <p className="mt-1.5"><StatusBadge status={status} /></p>}
        {score && <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold"><Star className="size-3.5 fill-marigold text-marigold" />{score}</p>}
        {application.interview && (
          <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-brand"><CalendarCheck className="size-3.5" />{formatDateTime(application.interview.start)}</p>
        )}
      </div>
    </div>
  );
}

export default function CandidateCard({ application, canMove, pending, onOpen, onMove }) {
  const status = getStatus(application);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: application.id, disabled: !canMove || pending });

  return (
    <li ref={setNodeRef} style={status ? { borderLeftColor: status.color, borderLeftWidth: 4 } : undefined} className={`card p-3 shadow-sm ${isDragging ? "opacity-40" : ""} ${pending ? "animate-pulse" : ""}`}>
      <div className="flex gap-1">
        <button className="min-w-0 flex-1 text-left" onClick={() => onOpen(application.id)} aria-label={`Open profile of ${application.name}`}>
          <CardBody application={application} />
        </button>
        {canMove && (
          <button {...attributes} {...listeners} aria-label={`Drag ${application.name}`} className="h-fit cursor-grab touch-none rounded p-1 text-muted hover:bg-canvas">
            <GripVertical className="size-4" />
          </button>
        )}
      </div>
      {canMove && (
        <select className="mt-2.5 w-full rounded-md border border-line bg-canvas px-2 py-1 text-xs font-semibold" aria-label={`Move ${application.name} to stage`} value={application.stage} disabled={pending} onChange={(e) => onMove(application.id, e.target.value)}>
          {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      )}
    </li>
  );
}
