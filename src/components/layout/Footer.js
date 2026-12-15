import Link from "next/link";
import Logo from "./Logo";

const COLUMNS = [
  {
    title: "For candidates",
    links: [
      { label: "Browse jobs", href: "/careers/northwind-labs" },
      { label: "Track an application", href: "/#track" },
    ],
  },
  {
    title: "For hiring teams",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Create a company", href: "/signup" },
      { label: "Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Roles", href: "/#roles" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-brand-dark text-white">
      <div className="h-1.5 bg-gradient-to-r from-sky via-violet via-35% to-coral" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-8 py-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Logo light />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/70">Applicant tracking and interview scheduling for teams that would rather talk to candidates than manage spreadsheets.</p>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-base font-bold">{column.title}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="inline-block text-white/70 transition hover:translate-x-1 hover:text-marigold">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="border-t border-white/15 py-5 text-sm text-white/60">© {new Date().getFullYear()} HireFlow. All rights reserved.</p>
      </div>
    </footer>
  );
}
