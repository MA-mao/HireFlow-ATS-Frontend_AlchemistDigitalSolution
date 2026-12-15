"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BriefcaseBusiness, CalendarClock, ExternalLink, LayoutDashboard, LogOut, Menu, Users, X } from "lucide-react";
import Logo from "@/components/layout/Logo";
import ThemeToggle from "@/components/layout/ThemeToggle";
import { Avatar, SkeletonList } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { ROLES } from "@/lib/constants";

// Navigation and route access are both driven by this list.
const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "recruiter", "interviewer"] },
  { href: "/jobs", label: "Jobs and pipeline", icon: BriefcaseBusiness, roles: ["admin", "recruiter", "interviewer"] },
  { href: "/availability", label: "Availability", icon: CalendarClock, roles: ["admin", "recruiter", "interviewer"] },
  { href: "/team", label: "Team", icon: Users, roles: ["admin"] },
];

export default function WorkspaceLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, ready, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const route = NAV.find((item) => pathname.startsWith(item.href));
  const allowed = Boolean(user) && (!route || route.roles.includes(user.role));

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/login");
    else if (!allowed) router.replace("/dashboard");
  }, [ready, user, allowed, router]);

  useEffect(() => setMenuOpen(false), [pathname]);

  if (!ready || !allowed) {
    return <div className="mx-auto max-w-4xl p-6"><SkeletonList /></div>;
  }

  return (
    <div className="min-h-screen lg:flex">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-brand-dark px-4 lg:hidden">
        <Logo light />
        <div className="flex items-center">
        <ThemeToggle className="text-white hover:bg-white/10" />
        <button onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="Menu" className="p-2 text-white">
          {menuOpen ? <X /> : <Menu />}
        </button>
        </div>
      </header>

      <aside className={`${menuOpen ? "flex" : "hidden"} fixed inset-x-0 bottom-0 top-14 z-30 flex-col overflow-y-auto bg-brand-dark p-4 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0`}>
        <Logo light className="mb-8 hidden px-2 lg:inline-flex" />
        <p className="px-3 pb-3 font-display text-lg font-bold">{user.company.name}</p>
        <nav className="space-y-1">
          {NAV.filter((item) => item.roles.includes(user.role)).map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold ${active ? "bg-white text-brand-dark" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
                <Icon className="size-4.5" />{label}
              </Link>
            );
          })}
          <a href={`/careers/${user.company.slug}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white">
            <ExternalLink className="size-4.5" />Career page
          </a>
        </nav>

        <div className="mt-auto flex items-center gap-3 border-t border-white/15 px-2 pt-4">
          <Avatar name={user.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-white/60">{ROLES[user.role]}</p>
          </div>
          <ThemeToggle className="hidden text-white/70 hover:bg-white/10 hover:text-white lg:grid" />
          <button onClick={() => { logout(); router.replace("/login"); }} aria-label="Sign out" title="Sign out" className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white">
            <LogOut className="size-4.5" />
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
