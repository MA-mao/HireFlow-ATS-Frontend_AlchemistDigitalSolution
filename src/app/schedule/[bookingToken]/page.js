"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CalendarX, CircleCheck, Globe } from "lucide-react";
import PublicShell from "@/components/layout/PublicShell";
import { Button, EmptyState, ErrorState, SkeletonList } from "@/components/ui";
import { buttonClass } from "@/lib/styles";
import { publicApi } from "@/services/api";
import { useToast } from "@/context/ToastContext";
import { useAsync } from "@/lib/useAsync";
import { formatDay, formatTime } from "@/lib/format";

function calendarFile({ start, end }, title) {
  const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//HireFlow//EN", "BEGIN:VEVENT",
    `UID:${stamp(start)}@hireflow`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${title}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export default function SchedulePage() {
  const { bookingToken } = useParams();
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => publicApi.schedule(bookingToken), [bookingToken]);
  const [selected, setSelected] = useState(null);
  const [booking, setBooking] = useState(false);
  const [timeZone, setTimeZone] = useState("UTC");

  useEffect(() => setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone), []);

  const days = useMemo(() => {
    const groups = new Map();
    data?.slots.forEach((slot) => {
      const day = formatDay(slot.start, timeZone);
      groups.set(day, [...(groups.get(day) || []), slot]);
    });
    return [...groups];
  }, [data, timeZone]);

  const confirm = async () => {
    setBooking(true);
    try {
      setData(await publicApi.book(bookingToken, selected.id));
      toast.success("Interview booked.");
    } catch (err) {
      toast.error(err.message);
      setSelected(null);
      reload({ silent: true });
    } finally {
      setBooking(false);
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([calendarFile(data.booked, `Interview with ${data.companyName}`)], { type: "text/calendar" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "interview.ics";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {loading && <SkeletonList count={3} />}
        {error && <ErrorState error={error} onRetry={reload} />}

        {data?.booked && (
          <div className="card animate-rise p-6 text-center sm:p-10">
            <CircleCheck className="mx-auto size-14 text-brand" />
            <h1 className="mt-3 text-3xl font-extrabold">Your interview is confirmed</h1>
            <p className="mt-4 text-xl font-semibold">{formatDay(data.booked.start, timeZone)}</p>
            <p className="text-lg">{formatTime(data.booked.start, timeZone)} to {formatTime(data.booked.end, timeZone)}</p>
            <p className="mt-1 text-sm text-muted">{timeZone.replace(/_/g, " ")}</p>
            <p className="mt-4 text-muted">{data.jobTitle} at {data.companyName}, with {data.booked.interviewer}.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={download}>Add to calendar</Button>
              <Link href={`/track/${data.applicationId}`} className={buttonClass("secondary")}>Track application</Link>
            </div>
          </div>
        )}

        {data && !data.booked && (
          <>
            <h1 className="text-3xl font-extrabold">Pick your interview time</h1>
            <p className="mt-1 text-muted">Hi {data.candidateName.split(" ")[0]}, this is for {data.jobTitle} at {data.companyName}.</p>
            <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-brand-soft px-3 py-1.5 text-sm font-semibold text-brand-ink">
              <Globe className="size-4" />Times are shown in {timeZone.replace(/_/g, " ")}
            </p>

            {days.length === 0 ? (
              <div className="mt-6">
                <EmptyState icon={CalendarX} title={data.eligible ? "No times are open yet" : "Booking is closed for this application"}>
                  {data.eligible ? "The hiring team has not added new slots. Please check again later." : "Check your application status for the latest update."}
                </EmptyState>
              </div>
            ) : (
              <div className="mt-6 space-y-6">
                {days.map(([day, slots]) => (
                  <section key={day}>
                    <h2 className="mb-2 font-bold">{day}</h2>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {slots.map((slot) => (
                        <button
                          key={slot.id}
                          aria-pressed={selected?.id === slot.id}
                          onClick={() => setSelected(slot)}
                          className={`rounded-lg border px-3 py-3 text-sm font-semibold ${selected?.id === slot.id ? "border-brand bg-brand text-white" : "border-line bg-surface hover:border-brand"}`}
                        >
                          {formatTime(slot.start, timeZone)}
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}

            {selected && (
              <div className="card sticky bottom-3 mt-6 flex flex-wrap items-center justify-between gap-3 p-4 shadow-lg">
                <p><strong>{formatDay(selected.start, timeZone)}, {formatTime(selected.start, timeZone)}</strong><span className="block text-sm text-muted">45 minutes with {selected.interviewer}</span></p>
                <Button loading={booking} onClick={confirm}>Confirm interview</Button>
              </div>
            )}
          </>
        )}
      </div>
    </PublicShell>
  );
}
