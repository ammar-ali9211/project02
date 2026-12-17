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

- Frontend: Vercel
- Backend: Render
