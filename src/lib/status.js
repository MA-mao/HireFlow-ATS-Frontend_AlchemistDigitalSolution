// Extra signals shown next to a candidate's stage: rejected, postponed and late.
export const LATE_AFTER_DAYS = 5;

const DAY = 86400000;

export const STATUSES = {
  rejected: { key: "rejected", label: "Rejected", color: "#B4473A", hint: "This candidate is not moving forward." },
  postponed: { key: "postponed", label: "Postponed", color: "#0F7FA8", hint: "The interview was moved. Send the candidate a new booking link." },
  late: { key: "late", label: "Late", color: "#D4660F" },
};

// Whole days since the candidate entered their current stage.
export function daysInStage(application) {
  const last = application.stageHistory[application.stageHistory.length - 1];
  return Math.floor((Date.now() - new Date(last.at).getTime()) / DAY);
}

// One status per candidate, or null when everything is on track.
export function getStatus(application) {
  if (application.stage === "rejected") return STATUSES.rejected;
  if (application.postponed) return STATUSES.postponed;

  // A candidate with an interview still ahead of them is not waiting on us.
  const interviewAhead = application.interview && new Date(application.interview.end) > new Date();
  const days = daysInStage(application);
  if (!interviewAhead && days > LATE_AFTER_DAYS) {
    return {
      ...STATUSES.late,
      label: `Late, ${days} days`,
      days,
      hint: `No movement for ${days} days. A quick follow-up keeps candidates engaged.`,
    };
  }
  return null;
}
