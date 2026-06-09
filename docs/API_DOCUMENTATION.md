# API Documentation

## Base URL

`http://localhost:3000/api`

## Headers

- `x-user-role`: `Recruiter` | `PlacementOfficer` | `Student`
- `x-user-id`: user identifier

## Swagger

- `GET /api/docs` for interactive Swagger UI
- `docs/openapi.yaml` contains the full OpenAPI specification

## Postman

- `docs/postman_collection.json` includes the complete collection for all onboarding API endpoints.

## Posting Governance Endpoints

### Create Posting

`POST /api/postings`

Body:

```json
{
  "title": "Frontend Engineer",
  "description": "Build UI components for onboarding workflows",
  "requiredSkills": ["React", "TypeScript", "PostgreSQL"],
  "recruiterId": "recruiter-1"
}
```

Success response:

```json
{
  "id": "...",
  "title": "Frontend Engineer",
  "status": "Draft"
}
```

### Submit Posting

`PATCH /api/postings/{id}/submit`

- Role: `Recruiter`
- Valid only from `Draft`

### Approve Posting

`PATCH /api/postings/{id}/approve`

- Role: `PlacementOfficer`
- Valid only from `SubmittedToPO`

### Reject Posting

`PATCH /api/postings/{id}/reject`

- Role: `PlacementOfficer`
- Valid only from `SubmittedToPO`

### Distribute Posting

`PATCH /api/postings/{id}/distribute`

- Role: `PlacementOfficer`
- Valid only from `POApproved`
- Distributes posting to eligible students based on skill matching

## Student Skill Matching Endpoint

### Get Student Postings

`GET /api/student/postings`

- Role: `Student`
- Returns distributed postings and a matching summary per posting.

Response example:

```json
[
  {
    "posting": {
      "id": "...",
      "title": "Frontend Engineer",
      "status": "Distributed"
    },
    "match": {
      "studentId": "student-1",
      "matchPercentage": 67,
      "matchedSkills": ["React"],
      "missingSkills": ["TypeScript", "PostgreSQL"],
      "recommendation": "Develop 2 skill(s) and re-evaluate candidate fit."
    }
  }
]
```

## Analytics Endpoints

### Posting Overview

`GET /api/analytics/posting-overview`

Response:

```json
{
  "totalPostings": 5,
  "postingsByStatus": {
    "Draft": 1,
    "SubmittedToPO": 1,
    "POApproved": 1,
    "Distributed": 2
  }
}
```

### Skill Demand Analysis

`GET /api/analytics/skill-demand`

Response:

```json
{
  "topDemandedSkills": [
    { "skill": "react", "count": 3 },
    { "skill": "typescript", "count": 2 }
  ]
}
```

### Matching Insights

`GET /api/analytics/match-insights`

Response:

```json
{
  "averageMatchPercentage": 72,
  "studentsAbove80Percent": [{ "studentId": "student-3", "name": "Sara" }]
}
```

### Placement Officer Dashboard (Bonus)

`GET /api/analytics/dashboard`

Response:

```json
{
  "distributedPostings": 2,
  "pendingReviews": 1,
  "readyForDistribution": 1,
  "totalStudents": 3,
  "recommendedActions": "Review submitted postings and distribute the highest-demand placements to eligible candidates first."
}
```
