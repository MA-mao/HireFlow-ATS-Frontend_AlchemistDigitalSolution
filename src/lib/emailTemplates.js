import { getStatus } from "./status";

// Ready-made emails for each step. Everything is plain text so it pastes anywhere.
const TEMPLATES = {
  received: {
    label: "Application received",
    subject: ({ jobTitle }) => `We received your application for ${jobTitle}`,
    body: ({ firstName, jobTitle, company, sender, trackLink }) => `Hi ${firstName},

Thank you for applying for the ${jobTitle} position at ${company}. We have your application and someone from the team will review it shortly.

You can see where your application stands at any time here:
${trackLink}

Kind regards,
${sender}
${company}`,
  },
  screening: {
    label: "Screening call",
    subject: ({ jobTitle }) => `Next step for your ${jobTitle} application`,
    body: ({ firstName, jobTitle, company, sender }) => `Hi ${firstName},

Thanks for your patience. We liked your application for the ${jobTitle} role and would like to set up a short call to hear more about your experience.

Could you reply with two or three times that suit you this week? We will confirm one as soon as we hear back.

Kind regards,
${sender}
${company}`,
  },
  interview: {
    label: "Interview invitation",
    subject: ({ jobTitle }) => `Choose a time for your ${jobTitle} interview`,
    body: ({ firstName, jobTitle, company, sender, bookingLink }) => `Hi ${firstName},

We would like to invite you to interview for the ${jobTitle} role at ${company}.

Please pick a time that works for you using the link below. Times are shown in your own timezone and you will get a confirmation straight away.
${bookingLink}

Kind regards,
${sender}
${company}`,
  },
  confirmed: {
    label: "Interview confirmation",
    subject: ({ jobTitle, interviewTime }) => `Your ${jobTitle} interview on ${interviewTime}`,
    body: ({ firstName, jobTitle, company, sender, interviewTime }) => `Hi ${firstName},

This is a quick note to confirm your interview for the ${jobTitle} role at ${company}.

When: ${interviewTime}

If you need to change the time, please reply as early as you can and we will sort it out.

Kind regards,
${sender}
${company}`,
  },
  postponed: {
    label: "Interview postponed",
    subject: ({ jobTitle }) => `We need to move your ${jobTitle} interview`,
    body: ({ firstName, jobTitle, company, sender, bookingLink }) => `Hi ${firstName},

I am sorry, but we have to postpone your interview for the ${jobTitle} role. Something has come up on our side and we would rather tell you now than leave it late.

You can choose a new time here:
${bookingLink}

Thank you for being flexible, and apologies for the inconvenience.

Kind regards,
${sender}
${company}`,
  },
  followup: {
    label: "Still reviewing",
    subject: ({ jobTitle }) => `An update on your ${jobTitle} application`,
    body: ({ firstName, jobTitle, company, sender, trackLink }) => `Hi ${firstName},

We know you have been waiting to hear about the ${jobTitle} role, and we have not forgotten you. We are still working through the process and will come back with next steps as soon as we can.

You can follow your application here:
${trackLink}

Thank you for your patience.

Kind regards,
${sender}
${company}`,
  },
  offer: {
    label: "Offer",
    subject: ({ jobTitle, company }) => `Your offer for the ${jobTitle} role at ${company}`,
    body: ({ firstName, jobTitle, company, sender }) => `Hi ${firstName},

I am delighted to let you know that we would like to offer you the ${jobTitle} position at ${company}. Everyone you met enjoyed talking to you.

I will send the full details separately. In the meantime, could you reply with a good time for a call to go through them together?

Congratulations, and we hope to welcome you to the team.

Kind regards,
${sender}
${company}`,
  },
  rejection: {
    label: "Not moving forward",
    subject: ({ jobTitle, company }) => `Your application for ${jobTitle} at ${company}`,
    body: ({ firstName, jobTitle, company, sender }) => `Hi ${firstName},

Thank you for the time you put into applying for the ${jobTitle} role at ${company}, and for speaking with us.

After careful consideration we have decided not to move forward with your application. It was not an easy decision, and it says nothing bad about your skills or experience.

We would be glad to hear from you again when a role comes up that suits you.

Kind regards,
${sender}
${company}`,
  },
};

export const TEMPLATE_OPTIONS = Object.entries(TEMPLATES).map(([id, template]) => ({ id, label: template.label }));

export function buildEmail(id, context) {
  const template = TEMPLATES[id];
  return { subject: template.subject(context), body: template.body(context) };
}

// The template that most likely fits where the candidate is right now.
export function suggestTemplate(application) {
  if (application.stage === "rejected") return "rejection";
  if (application.stage === "offer") return "offer";
  if (application.postponed) return "postponed";
  if (application.interview && new Date(application.interview.end) > new Date()) return "confirmed";
  if (getStatus(application)?.key === "late") return "followup";
  return { applied: "received", screening: "screening", interview: "interview" }[application.stage];
}
