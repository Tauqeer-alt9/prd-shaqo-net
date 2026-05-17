# Shaqo Net Platform - Database Architecture & Workflows

This document contains the complete database entity-relationship (ER) mapping, detailed table schemas, and professional workflows for the **Shaqo Net** platform. 

---

## 1. Database Entity-Relationship (ER) Diagram

You can copy the code below or view the diagram visually in any Markdown viewer (such as VS Code, GitHub, or any Mermaid rendering tool).

```mermaid
erDiagram
    USERS ||--|| PROFILES : has
    USERS ||--o| USER_ROLES : has
    USERS ||--o| JOB_SEEKERS : registers_as
    USERS ||--o| RECRUITERS : registers_as
    
    JOB_SEEKERS ||--o{ RESUMES_CV : uploads
    JOB_SEEKERS ||--o{ EDUCATION : lists
    JOB_SEEKERS ||--o{ WORK_EXPERIENCE : has
    JOB_SEEKERS ||--o{ SKILLS : possesses
    JOB_SEEKERS ||--o{ CERTIFICATES : holds
    JOB_SEEKERS ||--o{ IDENTIFICATION_DOCS : verifies_with
    
    COMPANIES ||--o{ RECRUITERS : employs
    COMPANIES ||--o{ COMPANY_DOCUMENTS : verifies_with
    COMPANIES ||--o{ JOBS : posts
    
    JOBS ||--o| JOB_CATEGORIES : belongs_to
    JOBS ||--o| JOB_LOCATIONS : located_at
    JOBS ||--o{ JOB_REQUIREMENTS : specifies
    JOBS ||--o{ JOB_BENEFITS : offers
    
    JOB_SEEKERS ||--o{ APPLICATIONS : submits
    JOBS ||--o{ APPLICATIONS : receives
    APPLICATIONS ||--|| APPLICATION_STATUS : updates
    APPLICATIONS ||--o| SHORTLISTS : adds_to
    APPLICATIONS ||--o| INTERVIEWS : schedules
```

---

## 2. Table Specifications & Datasets

### Module 1: User Management
*   **`users`**: Main credential storage.
    *   `id` (INT, PK, Auto-Increment)
    *   `email` (VARCHAR(150), Unique, Indexed)
    *   `password_hash` (VARCHAR(256))
    *   `role_id` (INT, FK -> `user_roles.id`)
    *   `is_active` (BOOLEAN, Default: True)
    *   `created_at` (TIMESTAMP)
*   **`user_roles`**: System permissions (`job_seeker`, `employer`, `admin`).
*   **`profiles`**: Extended user details (`first_name`, `last_name`, `phone_number`, `avatar_url`, `domain_preference`, `stream_preference`).

### Module 2: Job Seeker Datasets
*   **`job_seekers`**: Core candidate records linking to `users.id`.
*   **`resumes_cv`**: CV file locations (`file_path`, `is_primary`).
*   **`education`**: Qualifications (`institution`, `degree`, `start_date`, `end_date`).
*   **`work_experience`**: Employment histories (`company_name`, `job_title`, `description`).
*   **`skills`**: Technical/professional abilities.
*   **`certificates`**: Qualifications and professional accreditations.
*   **`languages`**: Language proficiencies (Somali, English, Arabic, etc.).
*   **`identification_docs`**: KYC Verification uploads (Passport/National ID).

### Module 3: Employer / Recruiter Datasets
*   **`companies`**: Public corporate records (`company_name`, `website`, `logo_url`, `description`).
*   **`recruiters`**: Corporate recruiting users (links `user_id` to `company_id`).
*   **`company_documents`**: Employer business credentials (business license, tax documents).

### Module 4: Job Posting Workflow
*   **`jobs`**: Core vacancy descriptions (`company_id`, `title`, `description`, `salary_range`, `status`).
*   **`job_categories`**: Domains (IT, Finance, NGO, Health, etc.).
*   **`job_locations`**: Regional identifiers (Somalia, Somaliland, East Africa, etc.).
*   **`job_requirements`**: Required parameters.
*   **`job_benefits`**: Specific benefits offered.

### Module 5: Application Workflow
*   **`applications`**: Active bids submitted by candidates (links `job_id` and `job_seeker_id`).
*   **`application_status`**: Pipeline states (`pending`, `shortlisted`, `rejected`).
*   **`shortlists`**: Grouping selected records.
*   **`interviews`**: Booking specifications (`interview_date`, `location_type`, `meeting_link_details`).
*   **`messages`**: Integrated secure communication logs.

### Module 6: Opportunity Publishing
*   **`tenders`**: Tenders advertisements.
*   **`courses`**: Professional development opportunities.
*   **`scholarships`**: Educational funding streams.
*   **`events`**: Industry webinars and job fairs.

### Module 7: Platform Administration
*   **`notifications`**: Transmitted messages (SMS/Email/In-App).
*   **`audit_logs`**: System tracking.
*   **`subscriptions`**: Employer monetized plan tiers.
*   **`reports`**: Intelligence metrics.

---

## 3. Core System Workflow Flowchart

```
User Registration
       ↓
Role Selection (Job Seeker / Employer)
       ↓
Profile Completion
       ↓
CV Upload & Qualification Entry
       ↓
Job Posting by Employer
       ↓
Job Search & Filtering
       ↓
Application Submission
       ↓
Application Review
       ↓
Shortlisting
       ↓
Interview Scheduling
       ↓
Hiring / Rejection Notification
```
