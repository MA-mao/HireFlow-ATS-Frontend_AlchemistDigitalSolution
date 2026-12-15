"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, FileText, Star, UserCheck } from "lucide-react";

const DURATION = 3200;

const CHIPS = [
  { icon: FileText, text: "Resume received", color: "bg-sky text-white", place: "left-[6%] top-[16%]", delay: 0.5 },
  { icon: Star, text: "Rated 5 stars", color: "bg-marigold text-onlight", place: "right-[7%] top-[22%]", delay: 0.9 },
  { icon: CalendarCheck, text: "Interview booked", color: "bg-coral text-onlight", place: "left-[9%] bottom-[18%]", delay: 1.3 },
  { icon: UserCheck, text: "Offer accepted", color: "bg-violet text-white", place: "right-[9%] bottom-[14%]", delay: 1.7 },
];

// Shown once when the app is first opened. A click or key press skips it.
export default function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const hide = () => setVisible(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(hide, reduced ? 600 : DURATION);
    window.addEventListener("keydown", hide);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", hide);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="splash fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-brand-dark text-white" onClick={() => setVisible(false)} aria-hidden="true">
      <div className="splash-blob absolute -left-24 -top-24 size-96 rounded-full bg-violet/60 blur-3xl" />
      <div className="splash-blob absolute -bottom-24 -right-24 size-96 rounded-full bg-coral/55 blur-3xl [animation-delay:-1.5s]" />
      <div className="splash-blob absolute bottom-1/4 left-1/4 size-72 rounded-full bg-sky/45 blur-3xl [animation-delay:-3s]" />

      {CHIPS.map(({ icon: Icon, text, color, place, delay }) => (
        <span key={text} className={`splash-pop absolute flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold shadow-xl sm:px-4 sm:text-sm ${color} ${place}`} style={{ animationDelay: `${delay}s` }}>
          <Icon className="size-4" />{text}
        </span>
      ))}

      <div className="relative flex flex-col items-center">
        <div className="flex h-24 items-end gap-2.5">
          {["h-10 bg-surface/60", "h-16 bg-surface", "h-24 bg-marigold"].map((bar, i) => (
            <span key={bar} className={`splash-bar w-5 rounded-lg ${bar}`} style={{ animationDelay: `${0.15 + i * 0.18}s` }} />
          ))}
        </div>
        <p className="mt-6 flex font-display text-5xl font-extrabold sm:text-6xl">
          {[..."HireFlow"].map((letter, i) => (
            <span key={i} className="splash-letter" style={{ animationDelay: `${0.6 + i * 0.07}s` }}>{letter}</span>
          ))}
        </p>
        <p className="splash-letter mt-2 text-white/75" style={{ animationDelay: "1.3s" }}>From application to offer</p>
        <div className="mt-8 h-1.5 w-56 overflow-hidden rounded-full bg-white/20">
          <div className="splash-progress h-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
