# University Technology Festival (P37)

CSC336 Web Technologies terminal exam, Task 1 and Task 2 of 5. A MERN application for a
three-day university technology festival: visitors discover events, participants
manage their accounts, and organizers publish events under the assigned festival
policy (at most two overlapping published competition registration windows per
organizer).

## Structure

- `Backend/` — Node.js, Express, MongoDB (Mongoose), JWT, bcrypt
- `Frontend/` — React (Vite), React Router, Axios, Bootstrap

## Run locally

Backend:

```text
cd Backend
npm install
npm start
```

Create `Backend/.env` from `Backend/.env.example` first. Never commit `.env`.

Frontend:

```text
cd Frontend
npm install
npm run dev
```

## Hosting

- Frontend (Vercel): https://project02-frontend-kappa.vercel.app
- Backend (Render): https://project02-backend-g0k9.onrender.com

Note: The backend is on Render's free tier, so the first load may take
up to a minute.

## Test Accounts

| Role | Username (Email) | Password |
| --- | --- | --- |
| Administrator | admin@test.com | admin123 |
| Organizer 1 | organizer1@project02.test | Organizer1@123 |
| Organizer 2 | organizer2@project02.test | Organizer2@123 |
| Participant | participant@project02.test | Participant@123 |
| Judge 1 | judge1@project02.test | Judge@123 |
| Judge 2 | judge2@project02.test | Judge@123 |
| Judge 3 | judge3@project02.test | Judge@123 |

Festival: 15-17 January 2027. Festival clock: 8 January 2027.
7 published events (Open 3, Upcoming 2, Closed 2).

## Task 2 complete: Participant Registration

- Workshops are entered individually, competitions as teams of 2 to 4
  members led by a captain who invites participants by email.
- Each participant may hold up to 3 confirmed entries across the festival.
- Waiting list priority is division A, then B, then C; eligible waiting
  entries are promoted when a place becomes available.
- Withdrawal by the entrant, the recorded captain, or the event owner
  (with a reason) settles waiting claims across open events.
- Notices and entry history are kept for every participant, and organizers
  can inspect claims, rosters and blocking members for their own events.

## API Operations

Base URL: the deployed API base URL submitted privately. All protected
operations need `Authorization: Bearer <token>` from sign-in. The server
enforces permissions and computes all outcomes.

### Auth and festival
- `POST /auth/register` — register a participant (name, email, password, university, division)
- `POST /auth/login` — sign in (email, password)
- `GET /auth/me` — current user
- `PUT /auth/profile` — update own name/university
- `GET /festival` — festival title, dates and stored clock
- `PUT /festival` — admin: set title, first date and clock
- `POST /festival/advance-clock` — admin: advance the festival clock

### Events and catalog
- `GET /events/home` — home summary and next deadlines
- `GET /events?search=&format=&state=&sort=&page=` — published catalog
- `GET /events/:code` — event details
- `POST /events` — organizer: create draft event
- `PUT /events/:id` — organizer: edit own event
- `POST /events/:id/publish` / `POST /events/:id/unpublish` — organizer
- `GET /events/my` — organizer: own events
- `POST /users` — admin: create organizer/judge
- `GET /users?search=&role=` — admin: list users

### Registration (Task 2)
- `GET /registration/events/:code/status` — vacancies, queue, own status, allowance
- `GET /registration/my` — own entries, history and allowance
- `POST /registration/teams` — create a competition team
- `GET /registration/teams` — own teams
- `POST /registration/teams/:id/invite` — captain invites by email
- `POST /registration/teams/:id/leave` / `POST /registration/teams/:id/transfer`
- `GET /registration/invitations` — received and sent invitations
- `POST /registration/invitations/:id/revoke` / `POST /registration/invitations/:id/respond`
- `POST /registration/enter` — request a workshop place or enter a team
- `POST /registration/entries/:id/withdraw` — entrant/captain/owner withdrawal
- `GET /registration/organizer/events/:code` — organizer claims view
- `GET /registration/notices` / `POST /registration/notices/:id/read`

### Program, venues and scheduling (Task 3)
- `GET /venues` — list venues
- `POST /venues` / `PUT /venues/:id` — admin: maintain venues
- `GET /program?day=&venue=` — public program with remaining places
- `GET /program/my` — participant confirmed/waiting/unscheduled sessions
- `GET /program/session/:code` — organizer/admin: current allocation
- `POST /program/assign` — organizer: assign or move a session (version checked)

### Payments and refunds
- `GET /payments/my` — participant statements
- `GET /payments/entry/:entryId` — statement for one entry
- `POST /payments` — submit simulated payment for the full balance
- `GET /payments/pending` — admin: pending payments
- `POST /payments/:id/verify` / `POST /payments/:id/reject` — admin decision
- `POST /admin/refund` — admin: record a refund installment

### Judging, attendance and results
- `POST /judging/assign` — organizer: assign a judge by email
- `GET /judging/judges/:code` — organizer: assigned judges
- `GET /judging/my` — judge: assigned competitions and progress
- `GET /judging/teams/:code` — judge: eligible teams
- `POST /judging/draft` / `POST /judging/submit` — judge scores
- `POST /judging/attendance/open` — organizer: open attendance
- `GET /judging/attendance/:code` — organizer: attendance records
- `POST /judging/attendance/:code/decide` / `POST /judging/attendance/:code/finalize`
- `POST /results/publish` — owner: publish results
- `GET /results/:code?version=` — public rankings by version
- `POST /results/appeal` — recorded captain appeal
- `GET /results/admin/appeals` / `POST /results/admin/appeals/:id/rule` — admin ruling

### Administration
- `POST /admin/cancel-event` — admin: cancel a published event
- `GET /admin/report?organizerId=&eventCode=` — financial report
- `GET /admin/lookup?entryId=` or `?reference=` — statement lookup
- `GET /admin/audit?eventCode=&action=` — audit trail
