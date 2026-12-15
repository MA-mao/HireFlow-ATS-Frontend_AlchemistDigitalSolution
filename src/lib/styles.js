const variants = {
  primary: "bg-brand text-white hover:bg-brand-dark",
  secondary: "border border-line bg-surface text-ink hover:border-brand hover:text-brand",
  ghost: "text-muted hover:bg-brand-soft hover:text-brand-ink",
  danger: "border border-line bg-surface text-danger hover:border-danger",
};

export function buttonClass(variant = "primary", size = "md") {
  const sizes = { sm: "px-3 py-1.5 text-sm", md: "px-4 py-2.5 text-sm", lg: "px-6 py-3 text-base" };
  return `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:opacity-55 ${variants[variant]} ${sizes[size]}`;
}
