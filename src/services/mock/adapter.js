// A browser-only stand in for the backend. It answers the same routes as the real API.
import { ApiError } from "../errors";
import { readDb, writeDb } from "./db";
import { readFile, saveFile, sampleResume } from "./files";
import { ROLES, STAGES, stageById } from "@/lib/constants";
import { getStatus } from "@/lib/status";
import { checkResume, isEmail } from "@/lib/validation";

export const FAIL_STAGE_KEY = "hireflow.failStageUpdates";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const now = () => new Date().toISOString();
const uid = (prefix) => `${prefix}-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}`;
const fail = (status, message) => {
  throw new ApiError(status, message);
};

const encode = (value) => btoa(JSON.stringify(value));
const signToken = (user) =>
  `${encode({ alg: "none", typ: "JWT" })}.${encode({ sub: user.id, role: user.role, exp: Date.now() + 8 * 3600000 })}.mock`;

function currentUser(db, token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    if (payload.exp < Date.now()) fail(401, "Your session has expired. Sign in again.");
    return db.users.find((u) => u.id === payload.sub) || fail(401, "Sign in to continue.");
  } catch (error) {
    if (error instanceof ApiError) throw error;
    return fail(401, "Sign in to continue.");
  }
}

function session(db, user) {
  const { password, ...safe } = user;
  return { ...safe, company: db.companies.find((c) => c.id === user.companyId) };
}

const allow = (user, ...roles) => {
  if (!roles.includes(user.role)) fail(403, "Your role does not allow this action.");
};

const own = (list, user, id, label) =>
  list.find((item) => item.id === id && item.companyId === user.companyId) || fail(404, `${label} not found.`);

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function withInterview(db, application) {
  const slot = db.slots.find((s) => s.applicationId === application.id && s.status === "booked");
  if (!slot) return { ...application, interview: null };
  const interviewer = db.users.find((u) => u.id === slot.interviewerId);
  return { ...application, interview: { start: slot.start, end: slot.end, interviewer: interviewer?.name } };
}

function companyBySlug(db, slug) {
  return db.companies.find((c) => c.slug === slug) || fail(404, "We could not find that company.");
}

function scheduleView(db, application) {
  const job = db.jobs.find((j) => j.id === application.jobId);
  const company = db.companies.find((c) => c.id === application.companyId);
  const booked = withInterview(db, application).interview;
  const eligible = ["screening", "interview"].includes(application.stage);
  const slots = booked || !eligible
    ? []
    : db.slots
        .filter((s) => s.companyId === application.companyId && s.status === "open" && new Date(s.start) > new Date())
        .sort((a, b) => a.start.localeCompare(b.start))
        .map((s) => ({ id: s.id, start: s.start, end: s.end, interviewer: db.users.find((u) => u.id === s.interviewerId)?.name }));
  return {
    applicationId: application.id,
    candidateName: application.name,
    jobTitle: job.title,
    companyName: company.name,
    eligible,
    booked,
    slots,
  };
}

const byToken = (db, token) =>
  db.applications.find((a) => a.bookingToken === token) || fail(404, "This booking link is not valid.");

const routes = [
  ["POST", "/api/auth/login", ({ db, body }) => {
    const user = db.users.find((u) => u.email === body.email.trim().toLowerCase() && u.password === body.password);
    if (!user) fail(401, "Email or password is incorrect.");
    return { token: signToken(user), user: session(db, user) };
  }],

  ["POST", "/api/auth/signup", ({ db, body }) => {
    const email = body.email.trim().toLowerCase();
    const slug = slugify(body.companyName);
    if (!slug) fail(422, "Enter a company name using letters or numbers.");
    if (db.users.some((u) => u.email === email)) fail(409, "An account with this email already exists.");
    if (db.companies.some((c) => c.slug === slug)) fail(409, "A company with this name is already registered.");
    const company = { id: uid("c"), name: body.companyName.trim(), slug, tagline: "Join our team.", location: "" };
    const user = { id: uid("u"), companyId: company.id, name: body.name.trim(), email, password: body.password, role: "admin" };
    db.companies.push(company);
    db.users.push(user);
    return { token: signToken(user), user: session(db, user) };
  }],

  ["GET", "/api/auth/me", ({ db, user }) => session(db, user()) ],

  ["GET", "/api/public/companies/:slug/jobs", ({ db, params }) => {
    const company = companyBySlug(db, params.slug);
    const jobs = db.jobs
      .filter((j) => j.companyId === company.id && j.status === "open")
      .sort((a, b) => b.postedAt.localeCompare(a.postedAt));
    return { company, jobs };
  }],

  ["GET", "/api/public/companies/:slug/jobs/:jobId", ({ db, params }) => {
    const company = companyBySlug(db, params.slug);
    const job = db.jobs.find((j) => j.id === params.jobId && j.companyId === company.id && j.status === "open");
    return job ? { company, job } : fail(404, "This position is no longer open.");
  }],

  ["POST", "/api/public/jobs/:jobId/applications", async ({ db, params, body }) => {
    const job = db.jobs.find((j) => j.id === params.jobId && j.status === "open") || fail(404, "This position is no longer open.");
    const file = body.get("resume");
    const resumeError = checkResume(file);
    if (resumeError) fail(422, resumeError);
    const email = String(body.get("email")).trim().toLowerCase();
    if (!isEmail(email)) fail(422, "Enter a valid email address.");
    if (db.applications.some((a) => a.jobId === job.id && a.email === email)) {
      fail(409, "You have already applied for this position with this email.");
    }
    const id = uid("HF").toUpperCase();
    const appliedAt = now();
    await saveFile(id, file);
    db.applications.push({
      id,
      jobId: job.id,
      companyId: job.companyId,
      name: body.get("name").trim(),
      email,
      phone: body.get("phone").trim(),
      portfolio: body.get("portfolio").trim(),
      coverNote: body.get("coverNote").trim(),
      resume: { name: file.name, size: file.size, type: file.type, fileId: id },
      stage: "applied",
      appliedAt,
      stageHistory: [{ stage: "applied", at: appliedAt }],
      activity: [{ id: uid("a"), text: "Application submitted", by: body.get("name").trim(), at: appliedAt }],
      notes: [],
      scorecards: [],
      bookingToken: uid("book"),
    });
    return { id };
  }],

  ["GET", "/api/public/applications/:id", ({ db, params }) => {
    const found = db.applications.find((a) => a.id.toLowerCase() === params.id.toLowerCase())
      || fail(404, "No application matches this ID.");
    const application = withInterview(db, found);
    const job = db.jobs.find((j) => j.id === application.jobId);
    const company = db.companies.find((c) => c.id === application.companyId);
    const { id, name, stage, postponed, appliedAt, stageHistory, interview, bookingToken } = application;
    return {
      id, name, stage, postponed: Boolean(postponed), appliedAt, stageHistory, interview,
      bookingToken: ["screening", "interview"].includes(stage) && !interview ? bookingToken : null,
      jobTitle: job.title,
      company: { name: company.name, slug: company.slug },
    };
  }],

  ["GET", "/api/public/schedule/:token", ({ db, params }) => scheduleView(db, byToken(db, params.token)) ],

  ["POST", "/api/public/schedule/:token", ({ db, params, body }) => {
    const application = byToken(db, params.token);
    const view = scheduleView(db, application);
    if (view.booked) fail(409, "You already have an interview booked.");
    if (!view.slots.some((s) => s.id === body.slotId)) fail(409, "That time was just taken. Pick another one.");
    Object.assign(db.slots.find((s) => s.id === body.slotId), { status: "booked", applicationId: application.id });
    application.postponed = false;
    if (application.stage !== "interview") {
      application.stage = "interview";
      application.stageHistory.push({ stage: "interview", at: now() });
    }
    application.activity.push({ id: uid("a"), text: "Booked an interview slot", by: application.name, at: now() });
    return scheduleView(db, application);
  }],

  ["GET", "/api/jobs", ({ db, user }) => {
    const me = user();
    return db.jobs
      .filter((j) => j.companyId === me.companyId)
      .sort((a, b) => b.postedAt.localeCompare(a.postedAt))
      .map((j) => ({ ...j, applicants: db.applications.filter((a) => a.jobId === j.id).length }));
  }],

  ["POST", "/api/jobs", ({ db, user, body }) => {
    const me = user();
    allow(me, "admin", "recruiter");
    const job = { ...body, id: uid("j"), companyId: me.companyId, status: "open", postedAt: now() };
    db.jobs.push(job);
    return job;
  }],

  ["PATCH", "/api/jobs/:id", ({ db, user, params, body }) => {
    const me = user();
    allow(me, "admin", "recruiter");
    const job = own(db.jobs, me, params.id, "Job");
    if (body.status) job.status = body.status;
    return job;
  }],

  ["GET", "/api/jobs/:id/applications", ({ db, user, params }) => {
    const me = user();
    const job = own(db.jobs, me, params.id, "Job");
    const applications = db.applications
      .filter((a) => a.jobId === job.id)
      .sort((a, b) => b.appliedAt.localeCompare(a.appliedAt))
      .map((a) => withInterview(db, a));
    return { job, applications };
  }],

  ["GET", "/api/applications/:id", ({ db, user, params }) => {
    const application = own(db.applications, user(), params.id, "Candidate");
    return withInterview(db, application);
  }],

  ["PATCH", "/api/applications/:id/stage", ({ db, user, params, body }) => {
    const me = user();
    allow(me, "admin", "recruiter");
    const application = own(db.applications, me, params.id, "Candidate");
    if (!STAGES.some((s) => s.id === body.stage)) fail(422, "Unknown stage.");
    if (localStorage.getItem(FAIL_STAGE_KEY) === "true") fail(500, "The server could not save this change.");
    application.stage = body.stage;
    application.postponed = false;
    application.stageHistory.push({ stage: body.stage, at: now() });
    application.activity.push({ id: uid("a"), text: `Moved to ${stageById(body.stage).label}`, by: me.name, at: now() });
    if (body.stage === "rejected") {
      db.slots
        .filter((s) => s.applicationId === application.id && new Date(s.start) > new Date())
        .forEach((s) => Object.assign(s, { status: "open", applicationId: null }));
    }
    return withInterview(db, application);
  }],

  ["POST", "/api/applications/:id/notes", ({ db, user, params, body }) => {
    const me = user();
    const application = own(db.applications, me, params.id, "Candidate");
    if (!body.text?.trim()) fail(422, "Write a note first.");
    application.notes.push({ id: uid("n"), author: me.name, text: body.text.trim(), at: now() });
    application.activity.push({ id: uid("a"), text: "Added a team note", by: me.name, at: now() });
    return withInterview(db, application);
  }],

  ["POST", "/api/applications/:id/scorecards", ({ db, user, params, body }) => {
    const me = user();
    const application = own(db.applications, me, params.id, "Candidate");
    const card = { ...body, id: uid("sc"), author: me.name, authorId: me.id, at: now() };
    // One scorecard per reviewer, a new submission replaces the old one.
    application.scorecards = [...application.scorecards.filter((s) => s.authorId !== me.id), card];
    application.activity.push({ id: uid("a"), text: "Submitted an interview scorecard", by: me.name, at: now() });
    return withInterview(db, application);
  }],

  ["POST", "/api/applications/:id/postpone", ({ db, user, params }) => {
    const me = user();
    allow(me, "admin", "recruiter");
    const application = own(db.applications, me, params.id, "Candidate");
    const slot = db.slots.find((s) => s.applicationId === application.id && s.status === "booked");
    if (!slot) fail(409, "This candidate has no booked interview to postpone.");
    // The slot is blocked rather than reopened, the usual reason is that nobody can take it.
    Object.assign(slot, { status: "blocked", applicationId: null });
    application.postponed = true;
    application.activity.push({ id: uid("a"), text: "Interview postponed", by: me.name, at: now() });
    return withInterview(db, application);
  }],

  ["GET", "/api/applications/:id/resume", async ({ db, user, params }) => {
    const application = own(db.applications, user(), params.id, "Candidate");
    if (!application.resume.fileId) {
      return sampleResume(application, db.jobs.find((j) => j.id === application.jobId).title);
    }
    return (await readFile(application.resume.fileId)) || fail(404, "The resume file is no longer available.");
  }],

  ["GET", "/api/availability", ({ db, user, query }) => {
    const me = user();
    return db.slots
      .filter((s) => s.companyId === me.companyId && s.start >= query.from && s.start < query.to)
      .filter((s) => me.role !== "interviewer" || s.interviewerId === me.id)
      .sort((a, b) => a.start.localeCompare(b.start))
      .map((s) => ({
        ...s,
        interviewer: db.users.find((u) => u.id === s.interviewerId)?.name,
        candidate: db.applications.find((a) => a.id === s.applicationId)?.name || null,
      }));
  }],

  ["POST", "/api/availability", ({ db, user, body }) => {
    const me = user();
    if (new Date(body.start) <= new Date()) fail(422, "Pick a time in the future.");
    if (new Date(body.end) <= new Date(body.start)) fail(422, "The end time must be after the start time.");
    const clash = db.slots.some((s) => s.interviewerId === me.id && body.start < s.end && body.end > s.start);
    if (clash) fail(409, "This overlaps with a slot you already have.");
    const slot = { id: uid("s"), companyId: me.companyId, interviewerId: me.id, start: body.start, end: body.end, status: body.status, applicationId: null };
    db.slots.push(slot);
    return slot;
  }],

  ["PATCH", "/api/availability/:id", ({ db, user, params, body }) => {
    const me = user();
    const slot = own(db.slots, me, params.id, "Slot");
    if (slot.interviewerId !== me.id && me.role !== "admin") fail(403, "You can only change your own slots.");
    if (slot.status === "booked") fail(409, "A booked slot cannot be changed.");
    slot.status = body.status === "blocked" ? "blocked" : "open";
    return slot;
  }],

  ["DELETE", "/api/availability/:id", ({ db, user, params }) => {
    const me = user();
    const slot = own(db.slots, me, params.id, "Slot");
    if (slot.interviewerId !== me.id && me.role !== "admin") fail(403, "You can only remove your own slots.");
    if (slot.status === "booked") fail(409, "A booked slot cannot be removed.");
    db.slots = db.slots.filter((s) => s.id !== slot.id);
    return null;
  }],

  ["GET", "/api/analytics/overview", ({ db, user }) => {
    const me = user();
    const jobs = db.jobs.filter((j) => j.companyId === me.companyId);
    const apps = db.applications.filter((a) => a.companyId === me.companyId);
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();

    const order = ["applied", "screening", "interview", "offer"];
    const funnel = order.map((stage, index) => ({
      stage,
      count: apps.filter((a) => a.stageHistory.some((h) => order.indexOf(h.stage) >= index)).length,
    }));

    const hireDays = apps
      .filter((a) => a.stage === "offer")
      .map((a) => (new Date(a.stageHistory.findLast((h) => h.stage === "offer").at) - new Date(a.appliedAt)) / 86400000);

    const today = new Date().toDateString();
    const interviews = db.slots
      .filter((s) => s.companyId === me.companyId && s.status === "booked")
      .filter((s) => new Date(s.start).toDateString() === today && new Date(s.end) > new Date())
      .sort((a, b) => a.start.localeCompare(b.start))
      .map((s) => {
        const application = apps.find((a) => a.id === s.applicationId);
        return {
          id: s.id,
          start: s.start,
          candidate: application?.name,
          jobTitle: jobs.find((j) => j.id === application?.jobId)?.title,
          interviewer: db.users.find((u) => u.id === s.interviewerId)?.name,
        };
      });

    // Candidates who need a nudge, longest waiting first. Postponed interviews go on top.
    const attention = apps
      .map((a) => withInterview(db, a))
      .map((a) => ({ a, status: getStatus(a) }))
      .filter(({ status }) => status && status.key !== "rejected")
      .sort((x, y) => (y.status.days ?? 999) - (x.status.days ?? 999))
      .slice(0, 6)
      .map(({ a, status }) => ({
        id: a.id,
        name: a.name,
        jobId: a.jobId,
        jobTitle: jobs.find((j) => j.id === a.jobId)?.title,
        stage: a.stage,
        status: status.key,
        label: status.label,
      }));

    return {
      activeJobs: jobs.filter((j) => j.status === "open").length,
      newApplicants: apps.filter((a) => a.appliedAt >= weekAgo).length,
      totalApplicants: apps.length,
      rejected: apps.filter((a) => a.stage === "rejected").length,
      avgTimeToHireDays: hireDays.length ? Math.round(hireDays.reduce((a, b) => a + b, 0) / hireDays.length) : null,
      funnel,
      interviews,
      attention,
    };
  }],

  ["GET", "/api/team", ({ db, user }) => {
    const me = user();
    return db.users.filter((u) => u.companyId === me.companyId).map(({ password, ...u }) => u);
  }],

  ["POST", "/api/team", ({ db, user, body }) => {
    const me = user();
    allow(me, "admin");
    const email = body.email.trim().toLowerCase();
    if (db.users.some((u) => u.email === email)) fail(409, "An account with this email already exists.");
    if (!ROLES[body.role]) fail(422, "Unknown role.");
    const member = { id: uid("u"), companyId: me.companyId, name: body.name.trim(), email, password: body.password, role: body.role };
    db.users.push(member);
    const { password, ...safe } = member;
    return safe;
  }],
];

function match(pattern, path) {
  const expected = pattern.split("/");
  const actual = path.split("/");
  if (expected.length !== actual.length) return null;
  const params = {};
  for (let i = 0; i < expected.length; i += 1) {
    if (expected[i].startsWith(":")) params[expected[i].slice(1)] = decodeURIComponent(actual[i]);
    else if (expected[i] !== actual[i]) return null;
  }
  return params;
}

export async function mockRequest(method, path, { body, query, token, onUploadProgress }) {
  if (onUploadProgress) {
    for (let percent = 10; percent <= 100; percent += 15) {
      await wait(120);
      onUploadProgress(Math.min(percent, 100));
    }
  } else {
    await wait(350);
  }

  for (const [routeMethod, pattern, handler] of routes) {
    const params = routeMethod === method && match(pattern, path);
    if (!params) continue;
    const db = readDb();
    const result = await handler({ db, params, body, query, user: () => currentUser(db, token) });
    if (method !== "GET") writeDb(db);
    // Hand back a copy, the same way a network response would.
    return result instanceof Blob || result === null ? result : structuredClone(result);
  }
  return fail(404, `No mock route for ${method} ${path}`);
}
