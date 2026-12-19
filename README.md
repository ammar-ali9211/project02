# University Technology Festival (P37)

CSC336 Web Technologies terminal exam, Task 1 of 5. A MERN application for a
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

Festival: 15-17 January 2027. Festival clock: 8 January 2027.
7 published events (Open 3, Upcoming 2, Closed 2).
