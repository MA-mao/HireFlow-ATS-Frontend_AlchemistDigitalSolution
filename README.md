# HireFlow

A multi-tenant applicant tracking system and interview scheduling frontend, built with Next.js (App Router), React and Tailwind CSS.

Candidates browse a company career page, apply with a resume and book their own interview slot. The hiring team manages a drag and drop pipeline, scorecards, availability and analytics.

**Live demo:** _add your Vercel or Netlify link here_

## Screenshots

### Career portal
![Career portal](docs/screenshots/career-portal.png)

### Kanban pipeline board
![Kanban board](docs/screenshots/kanban-board.png)

### Interview scheduler
![Availability manager](docs/screenshots/interview-availability.png)
![Candidate booking page](docs/screenshots/interview-booking.png)

### Analytics dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Beyond the brief
![Candidate email templates](docs/screenshots/candidate-email.png)
![Dark mode](docs/screenshots/dark-mode.png)

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local    # Windows PowerShell: copy .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | Backend origin, without a trailing slash | empty |
| `NEXT_PUBLIC_USE_MOCK` | `false` calls the real backend, anything else uses the mock API | `true` |

Restart the dev server after changing them.

## Demo data (mock mode)

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@northwind.test | demo1234 |
| Recruiter | recruiter@northwind.test | demo1234 |
| Interviewer | interviewer@northwind.test | demo1234 |

The sign in page also has one click buttons for these.

| What to try | Link |
| --- | --- |
| Career page | `/careers/northwind-labs` (second company: `/careers/lumen-health`) |
| Application tracker | `/track/HF-1005` |
| Interview booking | `/schedule/book-hf-1003` |

The mock API stores data in the browser (localStorage, and IndexedDB for uploaded resumes), so each visitor has a separate copy. "Reset demo data" on the dashboard restores the seed. On the board, "make stage updates fail" shows the optimistic update being rolled back.

## Extra features

These are additions on top of the required scope. None of them replaces anything in the brief.

**Candidate status colors.** Cards on the board and the dashboard carry a colored status next to the stage:

| Status | Color | When it appears |
| --- | --- | --- |
| Rejected | red | The candidate is in the Rejected stage |
| Postponed | blue | An interview was postponed and the candidate has not rebooked yet |
| Late | orange | No movement for more than 5 days and no interview coming up |

The board has filter chips for these, and the dashboard lists them under "Needs attention".

**Email templates.** The Email tab in the candidate profile has ready drafts: application received, screening call, interview invitation, interview confirmation, interview postponed, still reviewing, offer and not moving forward. The name, job, company and booking link are filled in, the text can be edited, and the email can be copied or opened in the mail app. The template that suits the candidate's current state is picked automatically.

**Postpone an interview.** Admins and recruiters can postpone a booked interview from the Profile tab. The slot is blocked, the candidate sees a notice on their tracking page and can pick a new time from the same booking link.

**Dark mode.** A toggle in every header. It follows the system setting until you pick one.

## Roles

| Action | Admin | Recruiter | Interviewer |
| --- | --- | --- | --- |
| View dashboard, jobs and candidates | yes | yes | yes |
| Add notes and scorecards | yes | yes | yes |
| Manage own interview slots | yes | yes | yes |
| Move candidates, create or close jobs | yes | yes | no |
| Postpone a booked interview, write candidate emails | yes | yes | no |
| Add team members | yes | no | no |

Route guards and hidden controls are for usability only. The backend must enforce the same rules.

### What each role does

**Admin** sets up and oversees the company.
- Everything a recruiter can do.
- Adds team members and chooses their role (Team page).
- Can block or remove any interviewer's open slot.

**Recruiter** runs the hiring pipeline.
- Creates and closes jobs.
- Moves candidates between stages on the Kanban board.
- Copies a candidate's interview booking link and sends it to them.
- Sees every interviewer's slots and every booked interview.

**Interviewer** takes part in the interviews.
- Adds, blocks and removes their own availability.
- Sees their booked interviews and the candidate's profile.
- Adds team notes and submits the 1 to 5 star scorecard.
- Has a read-only board: cannot move candidates or create jobs.

### How an interview gets booked

Nobody has to confirm an interview. The candidate books it and gets an instant confirmation.

1. **Interviewer** adds open slots on the Availability page.
2. **Recruiter** moves the candidate to Screening, opens the candidate profile and copies the booking link from the Profile tab.
3. **Candidate** opens the link (or the "Choose an interview time" button on their tracking page), picks a slot shown in their own timezone and presses Confirm.
4. The slot turns to **Booked** on the Availability page, the candidate moves to Technical Interview automatically, and the card on the board shows the interview time. The candidate can add it to their calendar.
5. If a candidate is rejected, their future slot opens up again.
6. If the interview has to move, a recruiter chooses **Postpone interview**. The slot is blocked and the candidate picks a new time from the same link.

## Project structure

```
src/
  app/                  Routes. Recruiter pages live in the (workspace) group behind the guard
  components/           UI, layout, careers and board components
  context/              Auth and toast state
  lib/                  Constants, formatting, validation, candidate status, email templates, data loading hook
  services/
    api.js              Every endpoint the app calls
    http.js             Real requests, or the mock adapter
    mock/               Mock routes, seed data and file storage
```

## REST API contract

Protected routes expect `Authorization: Bearer <JWT>`. Errors return a matching status code with `{ "message": "..." }`. Dates are ISO 8601 strings in UTC. Stages are `applied`, `screening`, `interview`, `offer`, `rejected`.

### Public

| Method | Endpoint | Body | Response |
| --- | --- | --- | --- |
| GET | `/api/public/companies/:slug/jobs` | | `{ company, jobs[] }` |
| GET | `/api/public/companies/:slug/jobs/:jobId` | | `{ company, job }` |
| POST | `/api/public/jobs/:jobId/applications` | multipart: `name, email, phone, portfolio, coverNote, resume` | `{ id }` |
| GET | `/api/public/applications/:id` | | `{ id, name, stage, postponed, appliedAt, stageHistory[], interview, bookingToken, jobTitle, company }` |
| GET | `/api/public/schedule/:token` | | `{ applicationId, candidateName, jobTitle, companyName, eligible, booked, slots[] }` |
| POST | `/api/public/schedule/:token` | `{ slotId }` | same as GET, `409` if the slot is taken |

### Authentication

| Method | Endpoint | Body | Response |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | `{ companyName, name, email, password }` | `{ token, user }` |
| POST | `/api/auth/login` | `{ email, password }` | `{ token, user }` |
| GET | `/api/auth/me` | | `user` (`id, name, email, role, company`) |

### Workspace

| Method | Endpoint | Body or query | Response |
| --- | --- | --- | --- |
| GET | `/api/jobs` | | `job[]` with `applicants` count |
| POST | `/api/jobs` | job fields | `job` |
| PATCH | `/api/jobs/:id` | `{ status: "open" \| "closed" }` | `job` |
| GET | `/api/jobs/:id/applications` | | `{ job, applications[] }` |
| GET | `/api/applications/:id` | | `application` |
| PATCH | `/api/applications/:id/stage` | `{ stage }` | `application` |
| POST | `/api/applications/:id/notes` | `{ text }` | `application` |
| POST | `/api/applications/:id/postpone` | | `application`, `409` if no interview is booked |
| POST | `/api/applications/:id/scorecards` | `{ technical, communication, problemSolving, comment }` (1 to 5) | `application` |
| GET | `/api/applications/:id/resume` | | file |
| GET | `/api/availability` | `?from&to` | `slot[]` with `interviewer`, `candidate` |
| POST | `/api/availability` | `{ start, end, status }` | `slot`, `409` on overlap |
| PATCH | `/api/availability/:id` | `{ status: "open" \| "blocked" }` | `slot` |
| DELETE | `/api/availability/:id` | | `204` |
| GET | `/api/analytics/overview` | | `{ activeJobs, newApplicants, totalApplicants, rejected, avgTimeToHireDays, funnel[{stage,count}], interviews[{id,start,candidate,jobTitle,interviewer}], attention[{id,name,jobId,jobTitle,stage,status,label}] }` |
| GET | `/api/team` | | `user[]` |
| POST | `/api/team` | `{ name, email, password, role }` | `user` |

The `application` object: `id, jobId, name, email, phone, portfolio, coverNote, resume{name,size}, stage, postponed, appliedAt, stageHistory[{stage,at}], activity[{id,text,by,at}], notes[{id,author,text,at}], scorecards[{id,author,authorId,technical,communication,problemSolving,comment,at}], bookingToken, interview{start,end,interviewer} | null`.

A candidate counts as late when they have spent more than 5 days in their current stage with no interview ahead of them. This is worked out on the client for the board and by the mock API for the dashboard, so a real backend only needs to return `attention` itself.

Time to hire is measured from the application date to the date the candidate reached Offer.

## Deployment (Vercel)

1. Push the project to a public GitHub repository.
2. On vercel.com choose **Add New, Project** and import the repository. Next.js is detected automatically.
3. Add `NEXT_PUBLIC_USE_MOCK=true` (or your backend URL with `false`) under Environment Variables.
4. Deploy, then paste the live link at the top of this file.

A real backend must allow the deployed origin through CORS.
