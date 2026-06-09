# 20-Minute Assessment Walkthrough Guide

## Objective

Demonstrate senior-level backend engineering: architecture decisions, advanced business logic, scalability thinking, and security approach.

---

## Part 1: Architecture Overview (3-4 minutes)

### Opening

"I built this using NestJS because it provides enterprise-grade structure with TypeScript, dependency injection, and clear module boundaries—exactly what you need for a backend that needs to scale."

### Module Structure

Show this diagram:

```
postings/ → Job posting state machine + recruitment workflow
├── entities/posting.entity.ts → Core data model
├── postings.service.ts → Business logic
├── postings.controller.ts → HTTP endpoints
└── dto/ → Request/response validation

students/ → Student data + availability
├── entities/student.entity.ts
├── students.service.ts
└── students.controller.ts

matching/ → Skill matching algorithm (CORE ADVANCED LOGIC)
├── matching.service.ts → Basic matching
└── advanced-matching.service.ts → [NEW] Weighted, strategic matching
   - Skill classification by importance
   - Weighted scoring (not just counting)
   - Critical vs nice-to-have skills
   - Confidence scoring
   - Equitable distribution strategy

analytics/ → Reporting & insights
├── analytics.service.ts → Basic metrics
└── advanced-analytics.service.ts → [NEW] Predictive insights
   - Placement metrics (time-to-fill, success rate)
   - Cohort analysis
   - Skill gap analysis
   - Predictive difficulty modeling
   - At-risk posting identification

auth/ → Role-based access control
└── roles.guard.ts → Header-based RBAC

common/ → Shared utilities
├── enums/posting-status.enum.ts
└── state-machine/posting-state-machine.ts → [NEW] Advanced FSM
   - Guard clauses for validation
   - Audit trails for compliance
   - State transition rules
   - Recovery pathways (rejected → draft)
```

**Why this structure matters:**

- **Separation of concerns**: Each module owns one business domain
- **Testability**: Business logic is isolated from HTTP layer
- **Scalability**: Can move to microservices by extracting modules
- **Maintainability**: Clear responsibility boundaries

---

## Part 2: Advanced Business Logic Deep Dive (7-8 minutes)

### 2.1 Skill Matching Engine (Advanced Algorithm)

**The Problem:**
"Naive skill matching just counts matching skills: Student has React+Node+Python, posting needs React+TypeScript+Node → 2/3 = 67%. But that misses the strategic importance of skills."

**The Solution - Weighted Matching:**

Show this code concept:

```typescript
// Classify skills by importance based on posting context
frontend posting: React(weight=3, critical) > TypeScript(weight=2) > CSS(weight=1)
backend posting: Node.js(weight=3, critical) > TypeScript(weight=3, critical) > React(weight=1)

// For student with [React, Node.js, JavaScript]:
Total weight available: 3+3+1 = 7
Student covers: 3(React) + 3(Node) + 0(TypeScript) = 6
Weighted score: 6/7 = 86% (better than 67%!)
Missing critical skill penalty: -15% for missing TypeScript

Final: 86% - 15% = 71% (accounts for criticality)
```

**Advanced features:**

1. **Skill normalization**: react, React, REACT, react.js all map to "react"
2. **Context-aware weighting**: Frontend roles prioritize different skills than backend
3. **Critical skill penalties**: Missing TypeScript might disqualify even if 80% matches
4. **Confidence scoring**: How sure are we in this match? (depends on data richness)
5. **Equitable distribution**: Don't send all 100 top candidates, distribute across skill profiles

**Why this matters:**

- Reflects real hiring: some skills matter more than others
- Reduces false positives (high match % that won't work)
- Shows algorithmic thinking, not just CRUD

### 2.2 State Machine with Governance

**The Problem:**
"Simple status transitions can't prevent invalid states or track who changed what."

**The Solution - Advanced FSM:**

Valid transitions:

```
Draft → SubmitToPO [Recruiter only, requires validation]
   ↓
SubmittedToPO → POApproved [PlacementOfficer, after review]
   ↓
POApproved → Distributed [PlacementOfficer, triggers matching]

Or:
SubmittedToPO → Rejected [PlacementOfficer, with feedback]
   ↓
Rejected → Draft [Recruiter can revise and resubmit]

Distributed → Closed [Final state]
```

**Guard clauses (validation at transition time):**

- ✅ Only Recruiters can submit (role check)
- ✅ Only PlacementOfficers can approve (role check)
- ✅ Can't approve without 1+ eligible candidates (business logic)
- ✅ Can't distribute to rejected postings (state check)

**Audit trail for compliance:**

```json
{
  "timestamp": "2024-01-15T10:30:00Z",
  "action": "distribute",
  "fromState": "POApproved",
  "toState": "Distributed",
  "userId": "po-123",
  "userRole": "PlacementOfficer",
  "metadata": {
    "eligibleCount": 15,
    "averageMatchPercentage": 72
  }
}
```

**Why this matters:**

- **Prevents bugs**: Can't transition to invalid state
- **Compliance**: Full audit trail for regulations
- **Debugging**: Can replay sequence of events
- **Recovery**: Supports re-submitting after rejection

### 2.3 Advanced Analytics

**Metrics the system provides:**

1. **Placement Metrics** (operational health):
   - Average time-to-fill (how fast do we place candidates?)
   - Success rate (% of postings with 1+ match)
   - At-risk postings (open 14+ days, <3 candidates)

2. **Skill Demand vs Supply** (market insights):
   - Top 10 demanded skills
   - Supply shortage percentage
   - Trend analysis (rising/stable/declining)
   - Critical skills needing investment

3. **Cohort Analysis** (student grouping):
   - Group students by skill profile
   - Identify common skill sets
   - Placement readiness assessment
   - Recommend learning paths

4. **Predictive Modeling** (strategic planning):
   ```
   For new posting:
   - Estimated difficulty (1-10 based on skill rarity)
   - Predicted time-to-fill (days)
   - Success probability (0-100%)
   - Top 3 recommended candidates
   - Risks (e.g., "skill too rare, may take 3+ weeks")
   - Recommendations (e.g., "offer mentorship to expand pool")
   ```

**Why this matters:**

- **Data-driven decisions**: Know which skills to invest in
- **Proactive management**: Identify at-risk postings before they fail
- **Predictive planning**: Estimate time-to-fill before posting
- **Strategic insight**: See cohorts and recommend training programs

---

## Part 3: Database & Scalability (3-4 minutes)

### Current: In-Memory

"Currently using in-memory storage for rapid development/demo. In production:"

### Production Ready: PostgreSQL Schema

```sql
-- Postings table
CREATE TABLE postings (
  id UUID PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('Draft', 'SubmittedToPO', 'POApproved', 'Distributed', 'Rejected', 'Closed'),
  recruiter_id VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  distributed_at TIMESTAMP,
  INDEX idx_status (status),          -- Fast filtering by state
  INDEX idx_recruiter (recruiter_id),  -- PO searches by recruiter
  INDEX idx_distributed (distributed_at) -- Timeline queries
);

-- Required skills junction table
CREATE TABLE posting_skills (
  posting_id UUID REFERENCES postings(id),
  skill_name VARCHAR(100) NOT NULL,
  weight INT DEFAULT 1,
  is_critical BOOLEAN DEFAULT FALSE,
  PRIMARY KEY (posting_id, skill_name)
);

-- Students table
CREATE TABLE students (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Student skills junction table
CREATE TABLE student_skills (
  student_id VARCHAR(100) REFERENCES students(id),
  skill_name VARCHAR(100) NOT NULL,
  proficiency_level INT, -- 1-5 scale
  PRIMARY KEY (student_id, skill_name),
  INDEX idx_skill (skill_name) -- Find students by skill
);

-- Match results (cached for performance)
CREATE TABLE match_results (
  id UUID PRIMARY KEY,
  posting_id UUID REFERENCES postings(id),
  student_id VARCHAR(100) REFERENCES students(id),
  match_percentage INT,
  weighted_score INT,
  is_eligible BOOLEAN,
  calculated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(posting_id, student_id),
  INDEX idx_posting (posting_id),
  INDEX idx_student (student_id),
  INDEX idx_eligible (is_eligible) -- Find all eligible matches
);

-- Audit logs (immutable history)
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY,
  posting_id UUID REFERENCES postings(id),
  action VARCHAR(50),
  from_state VARCHAR(50),
  to_state VARCHAR(50),
  user_id VARCHAR(100),
  user_role VARCHAR(50),
  reason TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_posting_audit (posting_id),
  INDEX idx_created_at (created_at)
);

-- Analytics cache (refreshed every 5 minutes)
CREATE TABLE analytics_cache (
  key VARCHAR(100) PRIMARY KEY,
  data JSONB NOT NULL,
  cached_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP
);
```

**Indexing strategy:**

- Search by status (common filtering)
- Find postings by recruiter
- Timeline queries (what's been active longest?)
- Skill searches (find students with X skill)
- Eligibility queries (who's eligible for this posting?)

### Scalability Path

1. **Short-term (< 100k records)**: PostgreSQL + query optimization
2. **Medium-term (100k - 1M)**: Add Redis caching for analytics
3. **Long-term (> 1M)**: Consider Elasticsearch for skill searches, message queue for batch matching

---

## Part 4: Security Approach (2-3 minutes)

### Current Architecture

```
Frontend (localhost:3001)
   ↓ /api/* requests
NextJS rewrites via next.config.js
   ↓ localhost:3000/api/*
Backend (localhost:3000)
   ↓ Validates headers:
   - x-user-role: Recruiter | PlacementOfficer | Student
   - x-user-id: recruiter-1, po-1, student-1
   ↓ RolesGuard checks
   ↓ Return data or 403 Forbidden
```

### Production Security (To Implement)

```
JWT-based authentication:
1. User logs in with credentials
2. Backend returns JWT token with claims: { userId, role, exp }
3. Frontend stores in localStorage + sends in Authorization header
4. Backend verifies JWT signature + expiration
5. Authorization checks role claims against @Roles() decorator

Example JWT payload:
{
  "sub": "recruiter-123",        // subject (user ID)
  "role": "Recruiter",
  "exp": 1642252800,              // expires in 24h
  "iat": 1642166400               // issued at
}
```

### Data Protection

- **RBAC enforcement**: `@Roles('PlacementOfficer')` decorator
- **Input validation**: DTO validation pipes (title, description, skills format)
- **Authorization**: Each endpoint validates user owns the resource
- **Audit logs**: Track who accessed/modified what
- **API versioning**: /api/v1/, /api/v2/ for backward compatibility

**Key principle:**
"Security isn't just authentication—it's role-based access control, data ownership validation, and complete audit trails."

---

## Part 5: Key Talking Points (Throughout)

### Design Patterns Used

- **Dependency Injection**: NestJS container manages service dependencies
- **State Machine**: Clear, validated transitions with guard clauses
- **Strategy Pattern**: Pluggable matching algorithms
- **Factory Pattern**: Creating postings with different rules
- **Decorator Pattern**: @Roles(), @Validate() cross-cutting concerns

### Why These Matter

"Each pattern solves a specific problem: DI makes testing easy, state machine prevents bugs, strategy pattern makes it extensible..."

### Performance Optimizations

- **Caching**: Analytics cached for 5 minutes (Redis in production)
- **Indexing**: Database queries optimized with strategic indices
- **Lazy loading**: Only fetch related data when needed
- **Batch operations**: Distribute to 1000 students efficiently

### Testing Strategy

"For senior roles, emphasize testing approach:"

- **Unit tests**: Service logic in isolation
- **Integration tests**: Full workflow (recruit → submit → approve → distribute)
- **E2E tests**: Frontend + backend together
- **State machine tests**: Verify all valid/invalid transitions
- **Security tests**: Verify RBAC, prevent authorization bypass

---

## Part 6: Walkthrough Flow (Actual Demo)

If possible, show running application:

1. **Frontend** (3001):
   - Show login page with role selector
   - Navigate as Recruiter → create posting
   - Switch role to PlacementOfficer → approve
   - Switch to Student → see distributed posting + match %

2. **Swagger** (3000/api/docs):
   - Show all endpoints
   - Click through matching algorithm response
   - Show analytics dashboard endpoint

3. **Postman Collection**:
   - Show complete workflow in one collection
   - Run requests sequentially
   - Highlight the data transformations

4. **Code Review**:
   - Advanced matching service (weighted algorithm)
   - State machine guards
   - Analytics caching strategy

---

## Part 7: Questions You'll Likely Get

### "Why NestJS?"

"NestJS gives us TypeScript, dependency injection, and clear module boundaries out of the box. It's built for scaling—we can extract modules to microservices later."

### "How does the matching algorithm decide skill importance?"

"We classify skills by posting context. A frontend role weights React higher than DevOps skills. We also implement critical skills—missing one can disqualify even with 90% overall match. This prevents hiring mismatches."

### "What about performance with 100k students?"

"We'd need a multi-layered approach: database indexing, caching for analytics (Redis), and maybe Elasticsearch for skill searches. The code is designed for that transition."

### "How do you prevent unauthorized access?"

"Role-based access control via headers (demo) or JWT (production). Each endpoint checks the user's role. Audit logs track everything for compliance."

### "What's the hardest part?"

"Balancing the matching algorithm—we want it sophisticated enough to be useful, but not so complex it's unmaintainable. The weighted skill approach strikes that balance."

### "What would you do differently?"

"In retrospect, I'd add event-driven distribution (message queue for async notifications), implement webhook support for third-party integrations, and use a graph database for skill relationships."

---

## Closing Statement (1 minute)

"This application demonstrates three advanced software engineering concepts:

1. **Business Logic Sophistication**: The weighted matching algorithm isn't just counting—it reasons about skill importance, criticality, and confidence. That's how real systems work.

2. **Architectural Patterns**: The state machine prevents invalid transitions. The modular structure supports scaling to microservices. This shows design thinking, not just coding.

3. **Scalability Roadmap**: Today it's in-memory, but we've documented the PostgreSQL schema, caching strategy, and indexing approach. That's production readiness.

For a Senior Software Engineer role, this represents the level of thinking expected: not just build it, but build it _right_, anticipating future needs and demonstrating architectural judgment."

---

## Pro Tips for Walkthrough

✅ **Speak with confidence**: You understand every line of code
✅ **Use analogies**: "The state machine is like a traffic light—you can only go green after red, never the other way"
✅ **Show trade-offs**: "We chose in-memory for speed, but here's the production schema..."
✅ **Ask clarifying questions**: "Are you more interested in the algorithm complexity or the architectural patterns?"
✅ **Have a backup story**: If they ask about something not implemented, explain the design (e.g., "For real authentication, we'd use JWT...")
✅ **Stay humble**: "This is a first iteration. In production, I'd add X, Y, Z..."

---

## Time Allocation (20 minutes)

- **0-2 min**: Welcome, overview
- **2-5 min**: Architecture diagram & module structure
- **5-13 min**: Deep dive into 3 advanced features (matching, state machine, analytics)
- **13-16 min**: Database design & scalability
- **16-19 min**: Security & production readiness
- **19-20 min**: Questions/closing

**Slack time**: Skip the least important section if running behind.
