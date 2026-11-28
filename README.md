# CareSync Frontend

Angular 19 single-page app for CareSync, a healthcare platform with patient, doctor and admin portals in one codebase.

- **Live app:** https://caresync-vikrant.vercel.app/
- **Architecture, security and design docs:** https://caresync-vikrant.vercel.app/docs

## Features

- **Patients:** book appointments, video consultations, lab tests, payments, vitals and reports
- **Doctors:** appointments, schedule and leave, SOAP reports, e-sign and earnings
- **Admins:** platform stats, appointment analytics, finance, lab tests and audit trails
- **Auth:** email/password and Google sign-in, MFA, session refresh

## Tech stack

Angular 19 · TypeScript · Tailwind CSS · RxJS · Chart.js · LiveKit (video) · jsPDF

## Getting started

```bash
cp .env.example .env   # fill in API_BASE_URL, GOOGLE_CLIENT_ID, etc.
npm install
npm start
```

`npm start` and `npm run build` first generate `src/environments/` from `.env` via `scripts/set-env.js`. The app needs the CareSync backend API running.

## Build

```bash
npm run build
```

## Docs page

`/docs` renders `public/docs/caresync.md` (Markdown with ` ```mermaid ` diagrams). Edit that file and redeploy; no code changes needed.
