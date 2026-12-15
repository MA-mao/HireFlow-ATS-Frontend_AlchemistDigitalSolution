import Link from "next/link";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-brand-dark p-12 text-white lg:flex">
        <Link href="/"><Logo light /></Link>
        <div>
          <p className="max-w-md font-display text-4xl font-bold leading-tight">Keep the whole hiring team looking at the same pipeline.</p>
          <div className="mt-8 flex gap-2" aria-hidden="true">
            {[0.25, 0.4, 0.6, 0.8].map((o) => <span key={o} className="h-2 w-14 rounded-full bg-surface" style={{ opacity: o }} />)}
            <span className="h-2 w-14 rounded-full bg-marigold" />
          </div>
        </div>
        <p className="text-sm text-white/60">Applicant tracking and interview scheduling</p>
      </aside>
      <main className="relative flex items-center justify-center px-4 py-10 sm:px-8">
        <ThemeToggle className="absolute right-4 top-4 text-muted hover:bg-brand-soft hover:text-brand" />
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 inline-block lg:hidden"><Logo /></Link>
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mb-6 mt-1 text-muted">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
