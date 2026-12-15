export const STAGES = [
  { id: "applied", label: "Applied", color: "#4C6B8A", public: "Application received" },
  { id: "screening", label: "Screening", color: "#7A5CA8", public: "Under review" },
  { id: "interview", label: "Technical Interview", color: "#B7791F", public: "Interview stage" },
  { id: "offer", label: "Offer", color: "#1F8A5B", public: "Offer" },
  { id: "rejected", label: "Rejected", color: "#B4473A", public: "Not moving forward" },
];

export const stageById = (id) => STAGES.find((s) => s.id === id) || STAGES[0];

export const WORK_TYPES = ["Remote", "Hybrid", "On-site"];

export const ROLES = {
  admin: "Admin",
  recruiter: "Recruiter",
  interviewer: "Interviewer",
};

export const RESUME_MAX_BYTES = 5 * 1024 * 1024;

export const SCORE_FIELDS = [
  { id: "technical", label: "Technical skills" },
  { id: "communication", label: "Communication" },
  { id: "problemSolving", label: "Problem solving" },
];
