const HOUR = 3600000;
const DAY = 24 * HOUR;

const daysAgo = (n, hour = 10) => {
  const d = new Date(Date.now() - n * DAY);
  d.setHours(hour, 15, 0, 0);
  return new Date(Math.min(d.getTime(), Date.now() - HOUR / 4)).toISOString();
};

const at = (dayOffset, hour, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d;
};

const slot = (id, interviewerId, start, extra = {}) => ({
  id,
  companyId: "c1",
  interviewerId,
  start: start.toISOString(),
  end: new Date(start.getTime() + 45 * 60000).toISOString(),
  status: "open",
  applicationId: null,
  ...extra,
});

const companies = [
  {
    id: "c1",
    name: "Northwind Labs",
    slug: "northwind-labs",
    tagline: "We build logistics software that warehouse teams enjoy using.",
    location: "Karachi, Lahore and remote",
  },
  {
    id: "c2",
    name: "Lumen Health",
    slug: "lumen-health",
    tagline: "Simple tools that give clinic staff their afternoons back.",
    location: "Islamabad and remote",
  },
];

const users = [
  { id: "u1", companyId: "c1", name: "Ayesha Khan", email: "admin@northwind.test", password: "demo1234", role: "admin" },
  { id: "u2", companyId: "c1", name: "Bilal Ahmed", email: "recruiter@northwind.test", password: "demo1234", role: "recruiter" },
  { id: "u3", companyId: "c1", name: "Sana Malik", email: "interviewer@northwind.test", password: "demo1234", role: "interviewer" },
  { id: "u4", companyId: "c2", name: "Omar Farooq", email: "admin@lumen.test", password: "demo1234", role: "admin" },
];

function job(id, companyId, title, department, workType, location, salaryMin, salaryMax, posted, summary) {
  return {
    id,
    companyId,
    title,
    department,
    workType,
    location,
    salaryMin,
    salaryMax,
    currency: "USD",
    employmentType: "Full-time",
    summary,
    responsibilities: [
      `Own day to day ${department.toLowerCase()} work from planning through delivery.`,
      "Work closely with product and design to agree on scope.",
      "Review work from teammates and share what you learn.",
    ],
    requirements: [
      "Two or more years in a similar role.",
      "Clear written communication.",
      "Comfortable owning a problem without step by step instructions.",
    ],
    status: "open",
    postedAt: daysAgo(posted),
  };
}

const jobs = [
  job("j1", "c1", "Frontend Engineer", "Engineering", "Remote", "Anywhere in Pakistan", 24000, 36000, 24, "Build the React screens our warehouse customers use every shift."),
  job("j2", "c1", "Backend Engineer", "Engineering", "Hybrid", "Karachi", 28000, 42000, 20, "Design APIs that keep orders, stock and couriers in step."),
  job("j3", "c1", "Product Designer", "Design", "Hybrid", "Lahore", 20000, 32000, 15, "Turn messy warehouse workflows into screens people understand at a glance."),
  job("j4", "c1", "Customer Success Lead", "Operations", "On-site", "Karachi", 18000, 26000, 9, "Help new customers go live and stay happy after launch."),
  job("j5", "c1", "Growth Marketer", "Marketing", "Remote", "Anywhere in Pakistan", 16000, 24000, 4, "Find the channels that bring in operations managers and double down on them."),
  job("j6", "c2", "Full Stack Developer", "Engineering", "Remote", "Anywhere in Pakistan", 30000, 44000, 6, "Ship features across our clinic scheduling product."),
];

// [name, jobId, stage, appliedDaysAgo, daysToCurrentStage]
const people = [
  ["Hamza Siddiqui", "j1", "applied", 1, 0],
  ["Mahnoor Raza", "j1", "applied", 2, 0],
  ["Usman Tariq", "j1", "screening", 8, 3],
  ["Zara Sheikh", "j1", "screening", 11, 4],
  ["Fahad Iqbal", "j1", "interview", 16, 9],
  ["Hira Nadeem", "j1", "interview", 18, 11],
  ["Daniyal Aziz", "j1", "offer", 22, 19],
  ["Rabia Aslam", "j1", "rejected", 20, 5],
  ["Saad Mehmood", "j2", "applied", 3, 0],
  ["Areeba Yousuf", "j2", "screening", 10, 4],
  ["Talha Javed", "j2", "interview", 14, 8],
  ["Noor Fatima", "j2", "offer", 19, 16],
  ["Imran Qureshi", "j2", "rejected", 17, 6],
  ["Mariam Abbas", "j3", "applied", 0, 0],
  ["Ali Raza", "j3", "screening", 7, 2],
  ["Sidra Hassan", "j3", "interview", 12, 7],
  ["Junaid Akram", "j4", "applied", 4, 0],
  ["Kiran Baig", "j4", "screening", 8, 3],
  ["Waqas Ali", "j5", "applied", 2, 0],
  ["Eman Shahid", "j6", "applied", 3, 0],
];

const PATHS = {
  applied: ["applied"],
  screening: ["applied", "screening"],
  interview: ["applied", "screening", "interview"],
  offer: ["applied", "screening", "interview", "offer"],
  rejected: ["applied", "screening", "rejected"],
};

function application([name, jobId, stage, appliedAgo, span], index) {
  const id = `HF-${1001 + index}`;
  const companyId = jobId === "j6" ? "c2" : "c1";
  const handle = name.toLowerCase().replace(/\s+/g, "");
  const path = PATHS[stage];
  const history = path.map((step, i) => ({
    stage: step,
    at: daysAgo(appliedAgo - Math.round((span * i) / Math.max(1, path.length - 1))),
  }));
  return {
    id,
    jobId,
    companyId,
    name,
    email: `${handle}@example.com`,
    phone: `+92 300 ${String(1000000 + index * 73421).slice(0, 7)}`,
    portfolio: `https://github.com/${handle}`,
    coverNote: "I enjoy building careful, useful products and would love to talk about how I can help your team.",
    resume: { name: `${name.replace(/\s+/g, "-")}-Resume.pdf`, size: 48000, type: "application/pdf", fileId: null },
    stage,
    postponed: false,
    appliedAt: history[0].at,
    stageHistory: history,
    activity: history.map((h, i) => ({
      id: `${id}-a${i}`,
      text: i === 0 ? "Application submitted" : `Moved to ${h.stage === "interview" ? "Technical Interview" : h.stage[0].toUpperCase() + h.stage.slice(1)}`,
      by: i === 0 ? name : "Bilal Ahmed",
      at: h.at,
    })),
    notes: ["interview", "offer"].includes(stage)
      ? [{ id: `${id}-n1`, author: "Bilal Ahmed", text: "Good first call. Asked thoughtful questions about the team.", at: history[1].at }]
      : [],
    scorecards: stage === "offer"
      ? [{ id: `${id}-s1`, author: "Sana Malik", authorId: "u3", technical: 5, communication: 4, problemSolving: 4, comment: "Solid fundamentals and explains trade-offs well.", at: history[2].at }]
      : [],
    bookingToken: `book-${id.toLowerCase()}`,
  };
}

export function createSeed() {
  const applications = people.map(application);

  // One interview that was moved, so the postponed state has something to show.
  const moved = applications.find((a) => a.name === "Sidra Hassan");
  moved.postponed = true;
  moved.activity.push({ id: `${moved.id}-postponed`, text: "Interview postponed", by: "Bilal Ahmed", at: daysAgo(1) });

  // Keep the two demo interviews later today, even when seeded late at night.
  const lastStart = at(0, 23, 45).getTime();
  const soon = (hours) => {
    const d = new Date(Math.min(Date.now() + hours * HOUR, lastStart));
    d.setMinutes(Math.floor(d.getMinutes() / 15) * 15, 0, 0);
    if (d.getTime() <= Date.now()) d.setTime(Date.now() + 5 * 60000);
    return d;
  };

  const slots = [
    slot("s1", "u3", soon(1), { status: "booked", applicationId: "HF-1005" }),
    slot("s2", "u2", soon(3), { status: "booked", applicationId: "HF-1011" }),
    slot("s3", "u3", at(1, 11)),
    slot("s4", "u3", at(1, 15)),
    slot("s5", "u3", at(2, 10)),
    slot("s6", "u2", at(2, 14, 30)),
    slot("s7", "u3", at(3, 12)),
    slot("s8", "u1", at(4, 16)),
    slot("s9", "u3", at(2, 13), { status: "blocked" }),
  ];

  return { companies, users, jobs, applications, slots };
}
