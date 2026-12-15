"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, pointerWithin, rectIntersection, useSensor, useSensors } from "@dnd-kit/core";
import { ArrowLeft, Search } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import Column from "@/components/board/Column";
import { CardBody } from "@/components/board/CandidateCard";
import CandidateDrawer from "@/components/board/CandidateDrawer";
import { ErrorState, SkeletonList } from "@/components/ui";
import { applicationsApi, jobsApi, USE_MOCK } from "@/services/api";
import { FAIL_STAGE_KEY } from "@/services/mock/adapter";
import { useAsync } from "@/lib/useAsync";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { STAGES, stageById } from "@/lib/constants";
import { STATUSES, getStatus } from "@/lib/status";

// Prefer the column under the pointer, fall back to overlap for keyboard dragging.
const collision = (args) => {
  const hits = pointerWithin(args);
  return hits.length ? hits : rectIntersection(args);
};

export default function BoardPage() {
  const { jobId } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => jobsApi.applications(jobId), [jobId]);
  const [pendingIds, setPendingIds] = useState(new Set());
  const [activeId, setActiveId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [query, setQuery] = useState("");
  const [failMode, setFailMode] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const canMove = user.role !== "interviewer";

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  useEffect(() => setFailMode(localStorage.getItem(FAIL_STAGE_KEY) === "true"), []);

  const patch = (id, changes) =>
    setData((current) => current && { ...current, applications: current.applications.map((a) => (a.id === id ? { ...a, ...changes } : a)) });

  // Update the board first, then confirm with the server and undo if it refuses.
  const move = async (id, stage) => {
    const application = data.applications.find((a) => a.id === id);
    if (!application || application.stage === stage || pendingIds.has(id)) return;
    const previous = application.stage;
    patch(id, { stage });
    setPendingIds((ids) => new Set(ids).add(id));
    try {
      patch(id, await applicationsApi.moveStage(id, stage));
      toast.success(`${application.name} moved to ${stageById(stage).label}.`);
    } catch (err) {
      patch(id, { stage: previous });
      toast.error(`${err.message} ${application.name} is back in ${stageById(previous).label}.`);
    } finally {
      setPendingIds((ids) => {
        const next = new Set(ids);
        next.delete(id);
        return next;
      });
    }
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data?.applications.filter((a) =>
      (!q || `${a.name} ${a.email}`.toLowerCase().includes(q)) &&
      (statusFilter === "all" || getStatus(a)?.key === statusFilter)
    ) || [];
  }, [data, query, statusFilter]);

  const counts = useMemo(() => {
    const found = { late: 0, postponed: 0, rejected: 0 };
    data?.applications.forEach((a) => {
      const status = getStatus(a);
      if (status) found[status.key] += 1;
    });
    return found;
  }, [data]);

  const active = data?.applications.find((a) => a.id === activeId);

  return (
    <>
      <Link href="/jobs" className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline">
        <ArrowLeft className="size-4" />All jobs
      </Link>
      {loading && <SkeletonList count={5} className="h-64" wrapper="grid gap-3 md:grid-cols-3 xl:grid-cols-5" />}
      {error && <ErrorState error={error} onRetry={reload} />}

      {data && (
        <>
          <PageHeader
            title={data.job.title}
            description={canMove ? "Drag a card by its handle, or use the stage menu on the card." : "You can review candidates and add feedback."}
            action={
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <input type="search" className="field !pl-9" placeholder="Find a candidate" aria-label="Find a candidate" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
            }
          />

          <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
            {[{ key: "all", label: "All candidates", color: null }, ...Object.values(STATUSES).map((s) => ({ key: s.key, label: s.key[0].toUpperCase() + s.key.slice(1), color: s.color }))].map((chip) => (
              <button
                key={chip.key}
                type="button"
                aria-pressed={statusFilter === chip.key}
                onClick={() => setStatusFilter(chip.key)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${statusFilter === chip.key ? "border-brand bg-brand text-white" : "border-line bg-surface hover:border-brand"}`}
              >
                {chip.color && <span className="size-2 rounded-full" style={{ background: chip.color }} />}
                {chip.label}{chip.key !== "all" && ` (${counts[chip.key]})`}
              </button>
            ))}
          </div>

          {USE_MOCK && canMove && (
            <label className="mb-4 flex w-fit cursor-pointer items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                className="size-4 accent-brand"
                checked={failMode}
                onChange={(e) => {
                  setFailMode(e.target.checked);
                  localStorage.setItem(FAIL_STAGE_KEY, String(e.target.checked));
                }}
              />
              Demo: make stage updates fail to see the rollback
            </label>
          )}

          <DndContext
            sensors={sensors}
            collisionDetection={collision}
            onDragStart={({ active: item }) => setActiveId(item.id)}
            onDragCancel={() => setActiveId(null)}
            onDragEnd={({ active: item, over }) => {
              setActiveId(null);
              if (over) move(item.id, over.id);
            }}
          >
            <div className={`flex gap-3 overflow-x-auto pb-4 ${activeId ? "" : "snap-x"}`}>
              {STAGES.map((stage) => (
                <Column
                  key={stage.id}
                  stage={stage}
                  applications={visible.filter((a) => a.stage === stage.id)}
                  pendingIds={pendingIds}
                  canMove={canMove}
                  onOpen={setOpenId}
                  onMove={move}
                />
              ))}
            </div>
            <DragOverlay>
              {active && <div className="card rotate-2 p-3 shadow-xl"><CardBody application={active} /></div>}
            </DragOverlay>
          </DndContext>
        </>
      )}

      <CandidateDrawer
        applicationId={openId}
        name={data?.applications.find((a) => a.id === openId)?.name}
        canMove={canMove}
        jobTitle={data?.job.title}
        onClose={() => setOpenId(null)}
        onMove={move}
        boardStage={data?.applications.find((a) => a.id === openId)?.stage}
        onChanged={(application) => patch(application.id, application)}
      />
    </>
  );
}
