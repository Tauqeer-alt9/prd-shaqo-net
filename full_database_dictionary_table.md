# Complete Database Data Dictionary (37 Tables)

This document contains the exact schema of every single table currently in the `shaqonet` database, pulled directly from MySQL.

## 🗄 Table: `application_status`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `status_name` | `varchar(50)` | NOT NULL |
| **PRIMARY KEY** | | `id` |
| **UNIQUE KEY** | `status_name` | `status_name` |

---

## 🗄 Table: `applications`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `job_id` | `int` | NOT NULL |
| `candidate_id` | `int` | NOT NULL |
| `cover_letter` | `text,` |  |
| `cv_url` | `varchar(255)` | DEFAULT NULL |
| `status` | `varchar(50)` | DEFAULT 'pending' |
| `created_at` | `timestamp` | NULL DEFAULT CURRENT_TIMESTAMP |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `job_id` | `job_id` |
| *INDEX* | `candidate_id` | `candidate_id` |
| **FOREIGN KEY** | `job_id` | → `jobs`.`id` |
| **FOREIGN KEY** | `candidate_id` | → `users`.`id` |

---

## 🗄 Table: `audit_logs`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `user_id` | `int` | DEFAULT NULL |
| `action` | `varchar(255)` | NOT NULL |
| `ip_address` | `varchar(50)` | DEFAULT NULL |
| `timestamp` | `datetime` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `user_id` | `user_id` |
| **FOREIGN KEY** | `user_id` | → `users`.`id` |

---

## 🗄 Table: `blogs`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `title` | `varchar(255)` | NOT NULL |
| `content` | `text` | NOT NULL |
| `author_id` | `int` | NOT NULL |
| `created_at` | `timestamp` | NULL DEFAULT CURRENT_TIMESTAMP |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `author_id` | `author_id` |
| **FOREIGN KEY** | `author_id` | → `users`.`id` |

---

## 🗄 Table: `certificates`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `job_seeker_id` | `int` | NOT NULL |
| `certificate_name` | `varchar(150)` | NOT NULL |
| `issuing_authority` | `varchar(150)` | DEFAULT NULL |
| `issue_date` | `date` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `job_seeker_id` | `job_seeker_id` |
| **FOREIGN KEY** | `job_seeker_id` | → `job_seekers`.`id` |

---

## 🗄 Table: `companies`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `company_name` | `varchar(150)` | NOT NULL |
| `website` | `varchar(150)` | DEFAULT NULL |
| `logo_url` | `varchar(255)` | DEFAULT NULL |
| `description` | `text,` |  |
| `is_verified` | `tinyint(1)` | DEFAULT NULL |
| `created_at` | `datetime` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| **UNIQUE KEY** | `company_name` | `company_name` |

---

## 🗄 Table: `company_documents`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `company_id` | `int` | NOT NULL |
| `doc_type` | `varchar(50)` | NOT NULL |
| `file_path` | `varchar(255)` | NOT NULL |
| `uploaded_at` | `datetime` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `company_id` | `company_id` |
| **FOREIGN KEY** | `company_id` | → `companies`.`id` |

---

## 🗄 Table: `courses`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `title` | `varchar(150)` | NOT NULL |
| `provider` | `varchar(150)` | NOT NULL |
| `duration` | `varchar(50)` | DEFAULT NULL |
| `link` | `varchar(255)` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |

---

## 🗄 Table: `education`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `job_seeker_id` | `int` | NOT NULL |
| `institution` | `varchar(150)` | NOT NULL |
| `degree` | `varchar(150)` | NOT NULL |
| `field_of_study` | `varchar(100)` | DEFAULT NULL |
| `start_date` | `date` | DEFAULT NULL |
| `end_date` | `date` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `job_seeker_id` | `job_seeker_id` |
| **FOREIGN KEY** | `job_seeker_id` | → `job_seekers`.`id` |

---

## 🗄 Table: `employees`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `name` | `varchar(100)` | NOT NULL |
| `age` | `int` | NOT NULL |
| **PRIMARY KEY** | | `id` |

---

## 🗄 Table: `events`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `title` | `varchar(150)` | NOT NULL |
| `event_date` | `datetime` | NOT NULL |
| `location` | `varchar(150)` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |

---

## 🗄 Table: `identification_docs`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `job_seeker_id` | `int` | NOT NULL |
| `doc_type` | `varchar(50)` | NOT NULL |
| `file_path` | `varchar(255)` | NOT NULL |
| `verified_at` | `datetime` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `job_seeker_id` | `job_seeker_id` |
| **FOREIGN KEY** | `job_seeker_id` | → `job_seekers`.`id` |

---

## 🗄 Table: `interviews`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `application_id` | `int` | NOT NULL |
| `interview_date` | `datetime` | NOT NULL |
| `interview_type` | `varchar(50)` | DEFAULT NULL |
| `meeting_link` | `varchar(255)` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `application_id` | `application_id` |
| **FOREIGN KEY** | `application_id` | → `applications`.`id` |

---

## 🗄 Table: `job_benefits`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `job_id` | `int` | NOT NULL |
| `benefit_desc` | `text` | NOT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `job_id` | `job_id` |
| **FOREIGN KEY** | `job_id` | → `jobs`.`id` |

---

## 🗄 Table: `job_categories`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `category_name` | `varchar(100)` | NOT NULL |
| **PRIMARY KEY** | | `id` |
| **UNIQUE KEY** | `category_name` | `category_name` |

---

## 🗄 Table: `job_locations`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `location_name` | `varchar(100)` | NOT NULL |
| **PRIMARY KEY** | | `id` |
| **UNIQUE KEY** | `location_name` | `location_name` |

---

## 🗄 Table: `job_requirements`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `job_id` | `int` | NOT NULL |
| `requirement_desc` | `text` | NOT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `job_id` | `job_id` |
| **FOREIGN KEY** | `job_id` | → `jobs`.`id` |

---

## 🗄 Table: `job_seekers`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `user_id` | `int` | NOT NULL |
| `bio` | `text,` |  |
| `skills_summary` | `text,` |  |
| `is_verified` | `tinyint(1)` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| **UNIQUE KEY** | `user_id` | `user_id` |
| **FOREIGN KEY** | `user_id` | → `users`.`id` |

---

## 🗄 Table: `jobs`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `title` | `varchar(255)` | NOT NULL |
| `description` | `text` | NOT NULL |
| `company_name` | `varchar(255)` | NOT NULL |
| `location` | `varchar(255)` | NOT NULL |
| `salary` | `varchar(100)` | DEFAULT NULL |
| `status` | `varchar(50)` | DEFAULT 'pending' |
| `employer_id` | `int` | NOT NULL |
| `created_at` | `timestamp` | NULL DEFAULT CURRENT_TIMESTAMP |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `employer_id` | `employer_id` |
| **FOREIGN KEY** | `employer_id` | → `users`.`id` |

---

## 🗄 Table: `languages`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `job_seeker_id` | `int` | NOT NULL |
| `language_name` | `varchar(50)` | NOT NULL |
| `proficiency` | `varchar(50)` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `job_seeker_id` | `job_seeker_id` |
| **FOREIGN KEY** | `job_seeker_id` | → `job_seekers`.`id` |

---

## 🗄 Table: `messages`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `sender_id` | `int` | NOT NULL |
| `receiver_id` | `int` | NOT NULL |
| `message_text` | `text` | NOT NULL |
| `sent_at` | `datetime` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `sender_id` | `sender_id` |
| *INDEX* | `receiver_id` | `receiver_id` |
| **FOREIGN KEY** | `sender_id` | → `users`.`id` |
| **FOREIGN KEY** | `receiver_id` | → `users`.`id` |

---

## 🗄 Table: `notifications`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `user_id` | `int` | NOT NULL |
| `content` | `text` | NOT NULL |
| `is_read` | `tinyint(1)` | DEFAULT NULL |
| `created_at` | `datetime` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `user_id` | `user_id` |
| **FOREIGN KEY** | `user_id` | → `users`.`id` |

---

## 🗄 Table: `permissions`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `permission_name` | `varchar(100)` | NOT NULL |
| **PRIMARY KEY** | | `id` |
| **UNIQUE KEY** | `permission_name` | `permission_name` |

---

## 🗄 Table: `profiles`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `user_id` | `int` | NOT NULL |
| `bio` | `text,` |  |
| `phone` | `varchar(50)` | DEFAULT NULL |
| `location` | `varchar(255)` | DEFAULT NULL |
| `skills` | `json` | DEFAULT NULL |
| `cv_url` | `varchar(255)` | DEFAULT NULL |
| `company_name` | `varchar(255)` | DEFAULT NULL |
| `company_website` | `varchar(255)` | DEFAULT NULL |
| `created_at` | `timestamp` | NULL DEFAULT CURRENT_TIMESTAMP |
| `first_name` | `varchar(100)` | DEFAULT NULL |
| `last_name` | `varchar(100)` | DEFAULT NULL |
| `phone_number` | `varchar(20)` | DEFAULT NULL |
| `avatar_url` | `varchar(255)` | DEFAULT NULL |
| `domain_preference` | `varchar(100)` | DEFAULT NULL |
| `stream_preference` | `varchar(100)` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| **UNIQUE KEY** | `user_id` | `user_id` |
| **FOREIGN KEY** | `user_id` | → `users`.`id` |

---

## 🗄 Table: `recruiters`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `user_id` | `int` | NOT NULL |
| `company_id` | `int` | NOT NULL |
| `job_title` | `varchar(100)` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| **UNIQUE KEY** | `user_id` | `user_id` |
| *INDEX* | `company_id` | `company_id` |
| **FOREIGN KEY** | `user_id` | → `users`.`id` |
| **FOREIGN KEY** | `company_id` | → `companies`.`id` |

---

## 🗄 Table: `reports`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `report_name` | `varchar(100)` | NOT NULL |
| `created_at` | `datetime` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |

---

## 🗄 Table: `resumes_cv`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `job_seeker_id` | `int` | NOT NULL |
| `file_path` | `varchar(255)` | NOT NULL |
| `is_primary` | `tinyint(1)` | DEFAULT NULL |
| `uploaded_at` | `datetime` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `job_seeker_id` | `job_seeker_id` |
| **FOREIGN KEY** | `job_seeker_id` | → `job_seekers`.`id` |

---

## 🗄 Table: `role_permissions`
| Column Name | Data Type | Constraints |
|---|---|---|
| `role_id` | `int` | NOT NULL |
| `permission_id` | `int` | NOT NULL |
| **PRIMARY KEY** | | `role_id`,`permission_id` |
| *INDEX* | `permission_id` | `permission_id` |
| **FOREIGN KEY** | `role_id` | → `roles`.`id` |
| **FOREIGN KEY** | `permission_id` | → `permissions`.`id` |

---

## 🗄 Table: `roles`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `role_name` | `varchar(50)` | NOT NULL |
| **PRIMARY KEY** | | `id` |
| **UNIQUE KEY** | `role_name` | `role_name` |

---

## 🗄 Table: `scholarships`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `title` | `varchar(150)` | NOT NULL |
| `institution` | `varchar(150)` | NOT NULL |
| `link` | `varchar(255)` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |

---

## 🗄 Table: `shortlists`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `application_id` | `int` | NOT NULL |
| `added_at` | `datetime` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `application_id` | `application_id` |
| **FOREIGN KEY** | `application_id` | → `applications`.`id` |

---

## 🗄 Table: `skills`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `job_seeker_id` | `int` | NOT NULL |
| `skill_name` | `varchar(100)` | NOT NULL |
| `proficiency_level` | `varchar(50)` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `job_seeker_id` | `job_seeker_id` |
| **FOREIGN KEY** | `job_seeker_id` | → `job_seekers`.`id` |

---

## 🗄 Table: `subscriptions`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `company_id` | `int` | NOT NULL |
| `plan_name` | `varchar(50)` | NOT NULL |
| `status` | `varchar(50)` | DEFAULT NULL |
| `start_date` | `datetime` | DEFAULT NULL |
| `end_date` | `datetime` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `company_id` | `company_id` |
| **FOREIGN KEY** | `company_id` | → `companies`.`id` |

---

## 🗄 Table: `tenders`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `title` | `varchar(255)` | NOT NULL |
| `organization` | `varchar(255)` | NOT NULL |
| `description` | `text` | NOT NULL |
| `deadline` | `date` | NOT NULL |
| `status` | `varchar(50)` | DEFAULT 'active' |
| `created_at` | `timestamp` | NULL DEFAULT CURRENT_TIMESTAMP |
| **PRIMARY KEY** | | `id` |

---

## 🗄 Table: `user_roles`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `role_name` | `varchar(50)` | NOT NULL |
| **PRIMARY KEY** | | `id` |
| **UNIQUE KEY** | `role_name` | `role_name` |

---

## 🗄 Table: `users`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `name` | `varchar(255)` | DEFAULT NULL |
| `email` | `varchar(255)` | NOT NULL |
| `password` | `varchar(255)` | DEFAULT NULL |
| `role_id` | `int` | NOT NULL |
| `status` | `varchar(50)` | DEFAULT 'active' |
| `created_at` | `timestamp` | NULL DEFAULT CURRENT_TIMESTAMP |
| `password_hash` | `varchar(256)` | DEFAULT NULL |
| `is_active` | `tinyint(1)` | DEFAULT '1' |
| **PRIMARY KEY** | | `id` |
| **UNIQUE KEY** | `email` | `email` |
| *INDEX* | `role_id` | `role_id` |

---

## 🗄 Table: `work_experience`
| Column Name | Data Type | Constraints |
|---|---|---|
| `id` | `int` | NOT NULL AUTO_INCREMENT |
| `job_seeker_id` | `int` | NOT NULL |
| `company_name` | `varchar(150)` | NOT NULL |
| `job_title` | `varchar(100)` | NOT NULL |
| `description` | `text,` |  |
| `start_date` | `date` | DEFAULT NULL |
| `end_date` | `date` | DEFAULT NULL |
| **PRIMARY KEY** | | `id` |
| *INDEX* | `job_seeker_id` | `job_seeker_id` |
| **FOREIGN KEY** | `job_seeker_id` | → `job_seekers`.`id` |

---

