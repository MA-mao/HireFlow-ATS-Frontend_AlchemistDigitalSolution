export default function Logo({ light = false, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display text-xl font-bold ${light ? "text-white" : "text-ink"} ${className}`}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={light ? "#ffffff1f" : "#094a3d"} />
        <rect x="6" y="17" width="5" height="9" rx="2" fill="#fff" opacity=".55" />
        <rect x="13.5" y="12" width="5" height="14" rx="2" fill="#fff" opacity=".8" />
        <rect x="21" y="6" width="5" height="20" rx="2" fill="#eeae36" />
      </svg>
      HireFlow
    </span>
  );
}
