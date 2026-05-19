# ShaqoNet — Technical Requirements Document (TRD)

---

# 1. Introduction

## 1.1 Purpose

This Technical Requirements Document (TRD) defines the complete technical architecture, infrastructure, backend systems, frontend standards, database architecture, security policies, integrations, deployment workflow, and operational requirements for ShaqoNet.

ShaqoNet is a modern employment and opportunity platform focused on Somalia and East Africa, connecting:

- Job Seekers
- Employers
- Recruiters
- Freelancers
- Organizations

The platform supports:

- Jobs
- Tenders
- Marketplace services
- Applications
- Profiles
- Notifications
- Blogs
- Company management

---

# 2. Business Objectives

## Core Platform Goals

- Help employers find qualified workers
- Help job seekers access opportunities
- Publish jobs, tenders, courses, and scholarships
- Support employer-candidate communication
- Expand employment access across East Africa
- Provide scalable digital recruitment infrastructure

---

# 3. System Overview

## 3.1 High-Level Architecture

```text
Client (Next.js Frontend)
       ↓
API Layer (Express.js Backend)
       ↓
Authentication & Authorization
       ↓
Service Layer
       ↓
Database Layer (MySQL)
       ↓
Realtime Layer (Socket.io + Redis)
       ↓
Cloud Storage & External Services
```

---

# 4. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (React 19) |
| Language | TypeScript |
| Backend | Node.js 20 + Express |
| Database | MySQL 8.0 |
| Query Layer | mysql2/promise |
| ORM | Optional Prisma |
| Authentication | JWT + OAuth2 |
| OAuth Providers | Google, LinkedIn |
| Realtime | Socket.io |
| Cache | Redis |
| File Storage | AWS S3 / Cloudinary |
| CI/CD | GitHub Actions |
| Containerization | Docker |
| Infrastructure | Azure / AWS |
| Monitoring | Grafana + Prometheus |
| Testing | Jest + Supertest |

---

# 5. Functional Requirements

## 5.1 Authentication Module

### Features

- Email/password login
- Google OAuth
- LinkedIn OAuth
- JWT authentication
- Session persistence
- Secure logout
- Password hashing
- Refresh token rotation

### Technical Requirements

| Requirement | Implementation |
|---|---|
| Password Hashing | bcryptjs |
| Token Expiry | 24 hours |
| Storage | HTTP-only cookies |
| Security | CSRF protection |
| Session Validation | JWT middleware |

---

## 5.2 Authorization System

### Roles

- Super Admin
- Staff
- Employer
- Candidate

### Permissions

- Manage users
- Manage jobs
- Moderate content
- Post jobs
- Apply for jobs

### Requirements

- RBAC middleware
- Route-level protection
- Permission-based APIs
- Admin-only endpoints

---

## 5.3 Job Management Module

### Employer Features

- Create job posts
- Edit/delete jobs
- Add salary & requirements
- Approve/reject applications
- View analytics

### Candidate Features

- Search jobs
- Filter jobs
- Save jobs
- Apply with CV
- Track application status

### Technical Requirements

| Feature | Requirement |
|---|---|
| Search | Indexed DB search |
| Pagination | Server-side |
| Uploads | CV attachment |
| Performance | <100ms queries |

---

## 5.4 Applications Module

### Features

- Submit applications
- Upload resumes
- Track status
- Employer review system
- Shortlisting

### Application Statuses

- applied
- reviewing
- shortlisted
- accepted
- rejected

---

## 5.5 Tender Module

### Features

- Publish tenders
- Submit bids
- Upload tender files
- Deadline tracking
- Tender notifications

---

## 5.6 Marketplace Module

### Features

- Service listings
- Freelancer profiles
- Proposal submissions
- Price negotiation
- Escrow-ready architecture

---

## 5.7 Company Module

### Features

- Company profiles
- Logos & branding
- Website links
- Verification documents

---

## 5.8 Blog & Content Module

### Features

- Publish blogs
- Draft management
- SEO metadata
- Rich text support

---

## 5.9 Notification System

### Realtime Events

| Event | Description |
|---|---|
| application:new | New application |
| application:update | Status update |
| job:approved | Job approved |
| message:new | Chat message |
| system:alert | Platform notifications |

### Technical Requirements

- Socket.io server
- Redis adapter
- Event throttling
- Read/unread state

---

# 6. Frontend Requirements

## 6.1 Frontend Architecture

### Framework

- Next.js App Router
- SSR + CSR hybrid rendering

### Folder Structure

```text
src/
├── app/
├── components/
├── modules/
├── services/
├── hooks/
├── context/
├── styles/
└── lib/
```

---

## 6.2 UI/UX Requirements

### Design System

| Property | Value |
|---|---|
| Font | Inter |
| Primary Color | Deep Blue |
| Accent Color | Teal |
| Theme | Dark/Light |
| UI Style | Glassmorphism |

### Responsive Breakpoints

| Device | Width |
|---|---|
| Mobile S | 320px |
| Mobile L | 480px |
| Tablet | 768px |
| Desktop | 1024px+ |

### Accessibility

Must comply with WCAG 2.1 AA:

- Keyboard navigation
- ARIA labels
- Focus indicators
- Proper contrast ratios

---

## 6.3 Frontend Performance

| Metric | Target |
|---|---|
| Lighthouse | ≥90 |
| First Load | <2s |
| Interaction Delay | <100ms |

### Optimization

- Lazy loading
- Image optimization
- Code splitting
- Route prefetching

---

# 7. Backend Requirements

## 7.1 Backend Architecture

```text
Routes
  ↓
Controllers
  ↓
Services
  ↓
Repositories
  ↓
Database
```

---

## 7.2 API Standards

### REST Standards

| Method | Purpose |
|---|---|
| GET | Fetch |
| POST | Create |
| PUT | Replace |
| PATCH | Update |
| DELETE | Remove |

### Standard Response Format

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {},
  "error": null
}
```

---

## 7.3 Middleware Requirements

Required middleware:

- Authentication
- Role validation
- Request validation
- Error handling
- Rate limiting
- Logging
- CORS

---

# 8. Database Requirements

## 8.1 Database Technology

| Property | Value |
|---|---|
| DBMS | MySQL 8.0 |
| Driver | mysql2/promise |
| Pool Limit | 10 |
| ORM | Optional Prisma |

---

## 8.2 Database Initialization

```text
Container Boot
   ↓
db.js initializeDatabase()
   ↓
Create Tables
   ↓
Seed Roles & Permissions
   ↓
Export Pool
```

---

## 8.3 Active Database Tables

### Core Tables

- users
- roles
- permissions
- role_permissions
- jobs
- applications
- companies
- blogs
- tenders

### Legacy Tables

28 inherited Flask tables retained for:

- Historical records
- Migration support
- Future integrations

---

## 8.4 Core Relationships

- roles → users
- users → jobs
- users → applications
- users → tenders
- users → companies
- jobs → applications
- roles ↔ permissions

---

## 8.5 Security Requirements

| Requirement | Implementation |
|---|---|
| Password Security | bcrypt |
| SQL Injection Protection | Prepared statements |
| SSL/TLS | Enabled |
| JWT Security | HS256 |
| CSRF Protection | Enabled |

### Allowed Query Pattern

```js
await db.execute(
  'SELECT * FROM users WHERE email = ?',
  [email]
);
```

---

# 9. File Upload System

## Supported Uploads

- CVs
- Company logos
- Certificates
- Identification documents
- Tender files

---

## Upload Limits

| File Type | Limit |
|---|---|
| Images | 5MB |
| CVs | 20MB |
| Documents | 10MB |

---

## Storage Requirements

Use:

- AWS S3
- Cloudinary
- Signed URLs
- CDN delivery

---

# 10. Realtime Infrastructure

| Technology | Details |
|---|---|
| Socket.io | Realtime communication |
| Redis Pub/Sub | Event distribution |
| Scaling | Horizontal scaling |
| Sticky Sessions | Enabled |
| Event Queues | Supported |

---

# 11. Security Architecture

## 11.1 Authentication Flow

```text
User Login
  ↓
Credential Validation
  ↓
JWT Generation
  ↓
Secure Cookie
  ↓
Protected API Access
```

---

## 11.2 Security Policies

| Area | Policy |
|---|---|
| Passwords | Never stored in plain text |
| JWT | Expire within 24h |
| Cookies | HTTP-only |
| APIs | Rate limited |
| Requests | Sanitized |

---

## 11.3 OWASP Compliance

The platform must mitigate:

- SQL Injection
- XSS
- CSRF
- Broken Authentication
- Sensitive Data Exposure

---

# 12. DevOps & Infrastructure

## 12.1 Docker Architecture

### Services

- frontend
- backend
- mysql
- redis

---

## 12.2 CI/CD Pipeline

```text
Git Push
  ↓
GitHub Actions
  ↓
Lint + Tests
  ↓
Docker Build
  ↓
Deploy to Cloud
```

---

## 12.3 Environments

| Environment | Purpose |
|---|---|
| Development | Local development |
| Staging | QA/testing |
| Production | Live system |

---

# 13. Monitoring & Logging

## 13.1 Logging

Use:

- Winston or Pino
- JSON structured logs

---

## 13.2 Monitoring

Track:

- API latency
- DB performance
- Memory usage
- Socket activity
- Failed logins

---

# 14. Testing Requirements

## 14.1 Frontend Testing

- Component testing
- Accessibility testing
- UI interaction testing

---

## 14.2 Backend Testing

- API testing
- Auth testing
- Integration testing

---

## 14.3 Coverage

Minimum:

- 80% unit test coverage

---

# 15. SEO Requirements

## Requirements

- Dynamic metadata
- OpenGraph support
- Sitemap generation
- robots.txt
- Semantic HTML

---

# 16. Performance Requirements

| Requirement | Target |
|---|---|
| API Latency | <200ms |
| DB Queries | <100ms |
| Concurrent Users | 5,000+ |
| Uptime SLA | 99.9% |

### Optimization

- Redis caching
- Pagination
- Indexed searches
- Lazy loading
- CDN assets

---

# 17. Migration Strategy

## Current State

Uses:

- Mock JSON storage

### Migration Path

1. Install mysql2
2. Configure environment variables
3. Create MySQL pool
4. Initialize schema
5. Seed initial data
6. Migrate mock data

---

# 18. Future Expansion

## Planned Future Modules

- AI job matching
- Video interviews
- Subscription billing
- Mobile applications
- Escrow payments
- Multi-language support
- Direct messaging
- Analytics dashboards

---

# 19. Acceptance Criteria

ShaqoNet is production-ready when:

- Authentication functions securely
- RBAC works correctly
- Core modules are stable
- Mobile responsiveness validated
- Lighthouse ≥90
- Test coverage ≥80%
- API latency targets achieved
- Database integrity enforced
- CI/CD pipeline stable
- No critical vulnerabilities exist
