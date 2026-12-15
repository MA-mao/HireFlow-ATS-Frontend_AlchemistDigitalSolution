"use client";

import { useMemo, useState } from "react";
import { Ban, ChevronLeft, ChevronRight, RotateCcw, Trash2 } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import SlotForm from "@/components/board/SlotForm";
import { Button, ErrorState, SkeletonList } from "@/components/ui";
import { availabilityApi } from "@/services/api";
import { useAsync } from "@/lib/useAsync";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { formatDate, formatTime } from "@/lib/format";

function weekStart(offset) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + offset * 7);
  return date;
}

const addDays = (date, n) => {
  const next = new Date(date);
  next.setDate(next.getDate() + n);
  return next;
};

const STYLES = {
  open: "border-brand/30 bg-brand-soft",
  booked: "border-marigold bg-marigold/15",
  blocked: "border-line bg-canvas text-muted",
};

export default function AvailabilityPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [offset, setOffset] = useState(0);
  const from = weekStart(offset);
  const days = Array.from({ length: 7 }, (_, i) => addDays(from, i));
  const { data: slots, loading, error, reload } = useAsync(
    () => availabilityApi.list(from.toISOString(), addDays(from, 7).toISOString()),
    [offset]
  );
  const [busyId, setBusyId] = useState(null);
  const zone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " "), []);

  const act = async (slot, action, message) => {
    setBusyId(slot.id);
    try {
      await action();
      toast.success(message);
      await reload({ silent: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <PageHeader title="Interview availability" description={`Add the times you can interview, or block the ones you cannot. Times are in ${zone}.`} />

      <SlotForm onSaved={() => reload({ silent: true })} />

      <div className="my-5 flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" aria-label="Previous week" onClick={() => setOffset(offset - 1)}><ChevronLeft className="size-4" /></Button>
        <Button variant="secondary" size="sm" aria-label="Next week" onClick={() => setOffset(offset + 1)}><ChevronRight className="size-4" /></Button>
        {offset !== 0 && <Button variant="ghost" size="sm" onClick={() => setOffset(0)}>This week</Button>}
        <p className="font-display text-lg font-bold">{formatDate(from, { day: "numeric", month: "short" })} to {formatDate(days[6])}</p>
      </div>

      {error && <ErrorState error={error} onRetry={reload} />}
      {loading && <SkeletonList count={4} className="h-32" wrapper="grid gap-3 sm:grid-cols-2 xl:grid-cols-7" />}
      {!loading && slots && (
        <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
          {days.map((day) => {
            const items = slots.filter((s) => new Date(s.start).toDateString() === day.toDateString());
            const today = day.toDateString() === new Date().toDateString();
            return (
              <section key={day.toISOString()} className={`card p-3 ${today ? "ring-2 ring-brand/40" : ""}`}>
                <h2 className="mb-2 text-sm font-bold">{formatDate(day, { weekday: "short", day: "numeric", month: "short" })}</h2>
                {items.length === 0 && <p className="py-3 text-center text-xs text-muted">No slots</p>}
                <ul className="space-y-2">
                  {items.map((slot) => {
                    const past = new Date(slot.start) < new Date();
                    const editable = slot.status !== "booked" && !past && (slot.interviewerId === user.id || user.role === "admin");
                    return (
                      <li key={slot.id} className={`rounded-lg border p-2.5 text-sm ${STYLES[slot.status]} ${past ? "opacity-55" : ""}`}>
                        <p className="font-bold">{formatTime(slot.start)} to {formatTime(slot.end)}</p>
                        <p className="text-xs capitalize">{slot.status}{slot.candidate && `: ${slot.candidate}`}</p>
                        {user.role !== "interviewer" && <p className="text-xs text-muted">{slot.interviewer}</p>}
                        {editable && (
                          <div className="mt-2 flex gap-1">
                            <Button variant="secondary" size="sm" disabled={busyId === slot.id}
                              onClick={() => act(slot, () => availabilityApi.update(slot.id, { status: slot.status === "open" ? "blocked" : "open" }), slot.status === "open" ? "Slot blocked." : "Slot opened.")}
                              aria-label={slot.status === "open" ? "Block slot" : "Unblock slot"} title={slot.status === "open" ? "Block" : "Unblock"} className="!px-2 !py-1">
                              {slot.status === "open" ? <Ban className="size-3.5" /> : <RotateCcw className="size-3.5" />}
                            </Button>
                            <Button variant="danger" size="sm" disabled={busyId === slot.id} onClick={() => act(slot, () => availabilityApi.remove(slot.id), "Slot removed.")} aria-label="Remove slot" title="Remove" className="!px-2 !py-1">
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
