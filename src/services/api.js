// Every network call in the app goes through this file.
import { request, USE_MOCK } from "./http";
export { ApiError } from "./errors";
export { USE_MOCK };

const id = encodeURIComponent;

export const authApi = {
  login: (credentials) => request("POST", "/api/auth/login", { body: credentials }),
  signup: (payload) => request("POST", "/api/auth/signup", { body: payload }),
  me: () => request("GET", "/api/auth/me"),
};

export const publicApi = {
  careers: (slug) => request("GET", `/api/public/companies/${id(slug)}/jobs`),
  job: (slug, jobId) => request("GET", `/api/public/companies/${id(slug)}/jobs/${id(jobId)}`),
  apply: (jobId, formData, onUploadProgress) =>
    request("POST", `/api/public/jobs/${id(jobId)}/applications`, { body: formData, onUploadProgress }),
  track: (applicationId) => request("GET", `/api/public/applications/${id(applicationId)}`),
  schedule: (token) => request("GET", `/api/public/schedule/${id(token)}`),
  book: (token, slotId) => request("POST", `/api/public/schedule/${id(token)}`, { body: { slotId } }),
};

export const jobsApi = {
  list: () => request("GET", "/api/jobs"),
  create: (job) => request("POST", "/api/jobs", { body: job }),
  update: (jobId, changes) => request("PATCH", `/api/jobs/${id(jobId)}`, { body: changes }),
  applications: (jobId) => request("GET", `/api/jobs/${id(jobId)}/applications`),
};

export const applicationsApi = {
  get: (appId) => request("GET", `/api/applications/${id(appId)}`),
  moveStage: (appId, stage) => request("PATCH", `/api/applications/${id(appId)}/stage`, { body: { stage } }),
  addNote: (appId, text) => request("POST", `/api/applications/${id(appId)}/notes`, { body: { text } }),
  postponeInterview: (appId) => request("POST", `/api/applications/${id(appId)}/postpone`),
  addScorecard: (appId, scorecard) =>
    request("POST", `/api/applications/${id(appId)}/scorecards`, { body: scorecard }),
  resume: (appId) => request("GET", `/api/applications/${id(appId)}/resume`, { responseType: "blob" }),
};

export const availabilityApi = {
  list: (from, to) => request("GET", "/api/availability", { query: { from, to } }),
  create: (slot) => request("POST", "/api/availability", { body: slot }),
  update: (slotId, changes) => request("PATCH", `/api/availability/${id(slotId)}`, { body: changes }),
  remove: (slotId) => request("DELETE", `/api/availability/${id(slotId)}`),
};

export const analyticsApi = {
  overview: () => request("GET", "/api/analytics/overview"),
};

export const teamApi = {
  list: () => request("GET", "/api/team"),
  add: (member) => request("POST", "/api/team", { body: member }),
};
