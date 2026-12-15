"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, Check, Star } from "lucide-react";
import { Avatar } from "@/components/ui";
import { STAGES } from "@/lib/constants";

const PATH = STAGES.filter((s) => s.id !== "rejected");

const UPDATES = [
  "Resume received",
  "Recruiter is reviewing the profile",
  "Interview booked for Tuesday, 11:00 AM",
  "Offer is ready to send",
];

// An illustration of one candidate moving through the pipeline.
export default function PipelinePreview() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = setInterval(() => setStep((s) => (s + 1) % PATH.length), 2200);
    return () => clearInterval(timer);
  }, []);

  const stage = PATH[step];

  return (
    <div className="animate-float rounded-2xl bg-surface p-5 text-ink shadow-2xl sm:p-6" role="img" aria-label="Example of a candidate moving from Applied to Offer">
      <div className="flex items-center gap-3">
        <Avatar name="Hira Nadeem" className="size-11 text-sm" />
        <div className="min-w-0 flex-1">
          <p className="font-bold">Hira Nadeem</p>
          <p className="text-sm text-muted">Frontend Engineer</p>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-marigold/20 px-2.5 py-1 text-sm font-bold">
          <Star className="size-4 fill-marigold text-marigold" />4.3
        </span>
      </div>

      <ol className="mt-5 space-y-2">
        {PATH.map((item, i) => (
          <li key={item.id} className="flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-all duration-500" style={{ borderColor: i === step ? item.color : "var(--color-line)", background: i === step ? `${item.color}14` : "var(--color-surface)" }}>
            <span className="grid size-6 place-items-center rounded-full text-white transition-colors duration-500" style={{ background: i <= step ? item.color : "var(--color-line)" }}>
              {i < step && <Check className="size-3.5" />}
              {i === step && <span className="size-2 rounded-full bg-surface" />}
            </span>
            <span className={`text-sm font-semibold ${i > step ? "text-muted" : ""}`}>{item.label}</span>
          </li>
        ))}
      </ol>

      <p key={step} className="animate-rise mt-4 flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-white" style={{ background: stage.color }}>
        <CalendarCheck className="size-4 shrink-0" />{UPDATES[step]}
      </p>
    </div>
  );
}
