import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import Footer from "./Footer";
import Logo from "./Logo";

export default function PublicShell({ children, action }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/"><Logo /></Link>
          <div className="flex items-center gap-2">
            <ThemeToggle className="text-muted hover:bg-brand-soft hover:text-brand" />
            {action}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
