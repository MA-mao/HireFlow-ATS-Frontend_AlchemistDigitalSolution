import Link from "next/link";
import { BarChart3, CalendarClock, FileText, KanbanSquare, MessagesSquare, Search, UserCheck, UserCog, Users } from "lucide-react";
import PublicShell from "@/components/layout/PublicShell";
import TrackForm from "@/components/careers/TrackForm";
import OpenRoles from "@/components/home/OpenRoles";
import PipelinePreview from "@/components/home/PipelinePreview";
import Reveal from "@/components/home/Reveal";
import { buttonClass } from "@/lib/styles";

const FEATURES = [
  { icon: KanbanSquare, title: "Drag and drop pipeline", text: "Move candidates across five stages. Changes show instantly and roll back if saving fails.", color: "bg-violet text-white", span: "lg:col-span-2" },
  { icon: CalendarClock, title: "Self service interviews", text: "Candidates pick a free slot in their own timezone, with no email back and forth.", color: "bg-coral text-onlight" },
  { icon: FileText, title: "Candidate profiles", text: "Resume, notes, timeline and star ratings sit together in one panel.", color: "bg-marigold text-onlight" },
  { icon: Search, title: "Branded career page", text: "Each company gets its own page with search, filters and salary ranges.", color: "bg-sky text-white" },
  { icon: BarChart3, title: "Hiring analytics", text: "See active jobs, new applicants, conversion funnel and time to hire.", color: "bg-brand text-white" },
];

const TICKER = [
  { label: "Career pages", dot: "bg-sky" },
  { label: "Resume uploads", dot: "bg-violet" },
  { label: "Drag and drop pipeline", dot: "bg-coral" },
  { label: "Team notes", dot: "bg-marigold" },
  { label: "Scorecards", dot: "bg-brand" },
  { label: "Interview booking", dot: "bg-sky" },
  { label: "Hiring analytics", dot: "bg-violet" },
];

const HEADLINE = ["Every candidate,", "from first resume", "to final offer."];

const STEPS = [
  { title: "Publish a job", text: "Add the role and it appears on your career page.", color: "var(--color-sky)" },
  { title: "Collect applications", text: "Candidates apply with a resume and get a tracking ID.", color: "var(--color-violet)" },
  { title: "Review and interview", text: "Share feedback and let candidates book a time.", color: "var(--color-marigold)" },
  { title: "Make the offer", text: "Move your best candidate to Offer.", color: "var(--color-brand)" },
];

const ROLES = [
  { icon: UserCog, name: "Admin", text: "Sets up the company, adds the team and sees everything.", tint: "bg-violet/10 text-violet" },
  { icon: Users, name: "Recruiter", text: "Posts jobs, runs the pipeline and sends booking links.", tint: "bg-coral/15 text-danger" },
  { icon: MessagesSquare, name: "Interviewer", text: "Shares availability and submits scorecards.", tint: "bg-sky/10 text-sky" },
];

export default function HomePage() {
  return (
    <PublicShell action={<Link href="/login" className={buttonClass("secondary", "sm")}>Sign in</Link>}>
      <section className="relative overflow-hidden bg-brand-dark text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-violet/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-coral/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-6xl">
              {HEADLINE.map((line, i) => (
                <span key={line} className="enter block" style={{ animationDelay: `${i * 0.15}s` }}>{line} </span>
              ))}
            </h1>
            <p style={{ animationDelay: "0.5s" }} className="enter mt-5 max-w-xl text-lg text-white/80">HireFlow keeps applications, team feedback and interview slots together, so nobody is chasing spreadsheets or email threads.</p>
            <div className="enter mt-8 flex flex-wrap gap-3" style={{ animationDelay: "0.65s" }}>
              <Link href="/signup" className="rounded-lg bg-marigold px-6 py-3 font-semibold text-onlight transition hover:-translate-y-0.5">Create your company</Link>
              <Link href="/careers/northwind-labs" className="rounded-lg border border-white/30 px-6 py-3 font-semibold hover:bg-white/10">Browse open jobs</Link>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-white/70"><UserCheck className="size-4" />Separate workspaces for admins, recruiters and interviewers</p>
          </div>
          <div className="enter relative mx-auto w-full max-w-sm" style={{ animationDelay: "0.4s" }}>
            <span className="animate-float absolute -left-8 -top-5 z-10 hidden rounded-full bg-coral px-4 py-2 text-sm font-bold text-onlight shadow-xl [animation-delay:-2s] sm:block">New application</span>
            <span className="animate-float absolute -bottom-5 -right-6 z-10 hidden rounded-full bg-violet px-4 py-2 text-sm font-bold text-white shadow-xl [animation-delay:-3.5s] sm:block">Scorecard added</span>
            <PipelinePreview />
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-b border-line bg-surface py-4" aria-hidden="true">
        <div className="animate-marquee flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex">
              {[...TICKER, ...TICKER].map((item, i) => (
                <li key={i} className="flex items-center gap-3 whitespace-nowrap px-6 font-display text-lg font-bold">
                  <span className={`size-2.5 rounded-full ${item.dot}`} />{item.label}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-3xl font-extrabold">What your hiring team gets</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text, color, span = "" }, i) => (
            <Reveal key={title} delay={(i % 3) * 100} className={span}>
              <div className={`group relative h-full overflow-hidden rounded-2xl p-6 transition duration-300 hover:-translate-y-2 hover:shadow-2xl ${color}`}>
                <Icon className="pointer-events-none absolute -bottom-6 -right-6 size-36 opacity-15 transition duration-500 group-hover:-rotate-12 group-hover:scale-110" />
                <Icon className="size-8 transition duration-300 group-hover:scale-125" />
                <h3 className="mt-8 text-xl font-bold">{title}</h3>
                <p className="mt-2 max-w-md leading-relaxed">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-extrabold">From job post to offer</h2>
          <ol className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <Reveal delay={i * 120}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full font-display text-lg font-bold text-ink ring-4" style={{ "--tw-ring-color": step.color }}>{i + 1}</span>
                    <span className="h-1 flex-1 rounded-full" style={{ background: step.color }} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                  <p className="mt-1 text-muted">{step.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <OpenRoles />

      <section id="roles" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <h2 className="text-3xl font-extrabold">A view for every role</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ROLES.map(({ icon: Icon, name, text, tint }, i) => (
            <Reveal key={name} delay={i * 100} className="flex gap-4">
              <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${tint}`}><Icon className="size-6" /></span>
              <div>
                <h3 className="text-lg font-bold">{name}</h3>
                <p className="text-muted">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-br from-violet to-sky p-8 text-white sm:p-12 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-extrabold">Set up your hiring workspace</h2>
              <p className="mt-2 max-w-lg text-white/90">Create your company, publish a job and share your career page.</p>
            </div>
            <Link href="/signup" className="rounded-lg bg-surface px-6 py-3 font-semibold text-ink transition hover:scale-105">Create your company</Link>
          </div>
        </Reveal>
      </section>

      <section id="track" className="bg-brand-soft">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 py-14 sm:px-6 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold">Already applied somewhere?</h2>
            <p className="mt-1 text-muted">Enter your application ID to see which stage you are in.</p>
          </div>
          <TrackForm />
        </div>
      </section>
    </PublicShell>
  );
}
