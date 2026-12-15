"use client";

import { useEffect, useRef } from "react";
import { CalendarClock, CircleX, Clock, LoaderCircle, Star, TriangleAlert, X } from "lucide-react";
import { stageById } from "@/lib/constants";
import { initials } from "@/lib/format";
import { buttonClass } from "@/lib/styles";

export function Button({ variant, size, loading, children, className = "", disabled, ...props }) {
  return (
    <button type="button" {...props} disabled={disabled || loading} className={`${buttonClass(variant, size)} ${className}`}>
      {loading && <LoaderCircle className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Field({ label, error, hint, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error
        ? <span role="alert" className="mt-1 block text-sm text-danger">{error}</span>
        : hint && <span className="mt-1 block text-sm text-muted">{hint}</span>}
    </label>
  );
}

export function StageBadge({ stage, label }) {
  const item = stageById(stage);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" style={{ color: item.color, background: `${item.color}17` }}>
      <span className="size-1.5 rounded-full" style={{ background: item.color }} />
      {label || item.label}
    </span>
  );
}

const STATUS_ICONS = { rejected: CircleX, postponed: CalendarClock, late: Clock };

export function StatusBadge({ status }) {
  const Icon = STATUS_ICONS[status.key];
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold" style={{ color: status.color, background: `${status.color}1f` }}>
      <Icon className="size-3.5" />
      {status.label}
    </span>
  );
}

export function Avatar({ name, className = "size-9 text-xs" }) {
  return (
    <span className={`inline-grid shrink-0 place-items-center rounded-full bg-brand-soft font-bold text-brand-ink ${className}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function Stars({ value, onChange, label }) {
  return (
    <div className="flex" role={onChange ? "radiogroup" : "img"} aria-label={onChange ? label : `${label}: ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const star = <Star className={`size-5 ${n <= value ? "fill-marigold text-marigold" : "text-line"}`} />;
        return onChange ? (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} of 5`} onClick={() => onChange(n)} className="p-1">
            {star}
          </button>
        ) : (
          <span key={n}>{star}</span>
        );
      })}
    </div>
  );
}

export function Skeleton({ className = "h-4 w-full" }) {
  return <div className={`animate-pulse rounded-lg bg-ink/8 ${className}`} />;
}

export function SkeletonList({ count = 4, className = "h-24", wrapper = "space-y-3" }) {
  return (
    <div className={wrapper} aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => <Skeleton key={i} className={`w-full ${className}`} />)}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-surface/60 px-6 py-10 text-center">
      {Icon && <Icon className="mx-auto mb-3 size-7 text-brand" />}
      <h3 className="text-lg font-bold">{title}</h3>
      {children && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <EmptyState
      icon={TriangleAlert}
      title="This did not load"
      action={onRetry && <Button variant="secondary" onClick={() => onRetry()}>Try again</Button>}
    >
      {error.message}
    </EmptyState>
  );
}

// Right hand drawer used for the application form and candidate profiles.
export function Drawer({ open, onClose, title, subtitle, children }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    panel.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && close.current();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="animate-slide-in absolute inset-y-0 right-0 flex w-full max-w-2xl flex-col bg-surface shadow-2xl outline-none">
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold">{title}</h2>
            {subtitle && <p className="truncate text-sm text-muted">{subtitle}</p>}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close panel"><X className="size-5" /></Button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7">{children}</div>
      </div>
    </div>
  );
}
