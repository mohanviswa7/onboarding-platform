# Backend Service

This backend scaffold supports the assessment requirements for job posting governance, student matching, and analytics.

## Run Locally

```bash
cd backend
npm install
npm run start:dev
```

## API Prefix

`/api`

## Demo Authentication

Requests should include headers:

- `x-user-role`
- `x-user-id`

Example:

- `x-user-role: Recruiter`
- `x-user-id: recruiter-1`

## Notes

The current implementation is an in-memory scaffold. It is ready to be extended with PostgreSQL persistence and JWT authentication.

## Swagger Docs

- Visit `http://localhost:3000/api/docs` after starting the backend.
- The OpenAPI spec is available at `docs/openapi.yaml`.
