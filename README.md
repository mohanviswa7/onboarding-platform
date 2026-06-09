# Onboarding Platform Assessment

This repository contains a backend scaffold for the Onboarding Platform Senior Software Engineer assessment.

## Scope

- Job Posting Governance
- Student Skill Matching
- Analytics & Reporting

## Structure

- `backend/`: NestJS-style backend scaffold
- `frontend/`: Next.js frontend experience for recruiters, students, and placement officers
- `docs/ARCHITECTURE.md`: Architecture and design decisions
- `docs/API_DOCUMENTATION.md`: API contract and sample payloads
- `docs/openapi.yaml`: OpenAPI 3.0 specification

## Getting Started

1. Start the backend:
   ```bash
   cd backend
   npm install
   npm run start:dev
   ```

2. Start the frontend in a separate terminal:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. Open the frontend at `http://localhost:3001` and the Swagger UI at `http://localhost:3000/api/docs`.

## Notes

This scaffold is built to support the assessment's required REST APIs, role-based control, state transitions, matching engine, and analytics endpoints.
