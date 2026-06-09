# Onboarding Platform Frontend

This frontend is built with Next.js and provides user flows for recruiters, students, and placement officers.

## Run locally

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on `http://localhost:3001`.

## Routes

- `/`: Landing page
- `/postings`: Job posting governance and workflow actions
- `/student`: Student skill matching dashboard
- `/analytics`: Analytics and reporting dashboard

## Notes

The frontend talks to the backend at `http://localhost:3000/api` and sends `x-user-role` and `x-user-id` headers to support the current demo authorization model.

## Login / role switching

Use the header login panel to switch between Recruiter, Placement Officer, and Student roles.
The selected role and user ID are saved locally so the app preserves the session across refreshes.
