# Architecture Document

## Overview

This backend scaffold is designed to satisfy the assessment requirements for:

- Job Posting Governance
- Student Skill Matching
- Analytics & Reporting

The project uses a NestJS-style modular architecture to separate responsibilities into:

- `postings`: governance, state transitions, recruiter and placement officer workflows
- `students`: student-facing posting discovery
- `matching`: skill comparison and eligibility scoring
- `analytics`: operational insights for Placement Officers

## Key Decisions

- **NestJS-style modules** were chosen to align with the preferred stack and to support service boundary separation.
- **Role-based control** is enforced using a custom `RolesGuard` and `@Roles()` decorator.
- The application is designed to support a **PostgreSQL-backed migration** later, but currently uses in-memory entities to keep the scaffold lightweight.
- **Clear state transitions** for postings ensure invalid transitions are rejected and only distributed postings are visible to students.

## Data Model

### Posting

- `id`
- `title`
- `description`
- `requiredSkills`
- `recruiterId`
- `status`
- `eligibleStudentIds`
- `distributedAt`
- `createdAt`
- `updatedAt`

### Student

- `id`
- `name`
- `skills`
- `createdAt`

### Match Result

- `matchPercentage`
- `matchedSkills`
- `missingSkills`
- `recommendation`

## Security Approach

- API access is protected by a **role guard**.
- Requests are expected to provide headers `x-user-role` and `x-user-id` for demo authentication.
- Only recruiters can create and submit postings.
- Only placement officers can approve, reject, distribute postings, and access analytics.
- Only students can retrieve student posting recommendations.

## Scalability Considerations

- The code is modular so each domain can scale independently.
- Business logic is isolated from persistence, enabling a transition to PostgreSQL or another SQL database.
- Analytics calculations can be migrated to asynchronous batch jobs if dataset size grows.
- The matching engine is designed to be replaced by a more advanced search or vector-based matching service.

## Future Improvements

- Persist entities to PostgreSQL using TypeORM or Prisma.
- Add real authentication and JWT-based authorization.
- Implement pagination and filtering for posting listings.
- Add event-driven distribution notifications to students.
- Add test coverage for state transitions, RBAC, and analytics metrics.
