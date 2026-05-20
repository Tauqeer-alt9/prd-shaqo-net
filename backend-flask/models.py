from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

db = SQLAlchemy()

# ==========================================
# MODULE 1: USER MANAGEMENT MODULE
# ==========================================

class UserRole(db.Model):
    __tablename__ = 'user_roles'
    id = db.Column(db.Integer, primary_key=True)
    role_name = db.Column(db.String(50), unique=True, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'role_name': self.role_name
        }

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=True)
    email = db.Column(db.String(150), unique=True, nullable=False, index=True)
    password_hash = db.Column('password', db.String(256), nullable=False)
    role_id = db.Column(db.Integer, db.ForeignKey('user_roles.id'), nullable=False)
    status = db.Column(db.String(50), default='active')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    role = db.relationship('UserRole', backref=db.backref('users', lazy=True))
    profile = db.relationship('Profile', backref='user', uselist=False, cascade="all, delete-orphan")
    job_seeker = db.relationship('JobSeeker', backref='user', uselist=False, cascade="all, delete-orphan")
    recruiter = db.relationship('Recruiter', backref='user', uselist=False, cascade="all, delete-orphan")

    @property
    def is_active(self):
        return self.status == 'active'

    @is_active.setter
    def is_active(self, value):
        self.status = 'active' if value else 'inactive'

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'name': self.name,
            'role': self.role.role_name if self.role else None,
            'is_active': self.is_active,
            'status': self.status,
            'created_at': self.created_at.isoformat()
        }

class Profile(db.Model):
    __tablename__ = 'profiles'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    first_name = db.Column(db.String(100), nullable=True)
    last_name = db.Column(db.String(100), nullable=True)
    phone_number = db.Column(db.String(20), nullable=True)
    avatar_url = db.Column(db.String(255), nullable=True)
    domain_preference = db.Column(db.String(100), nullable=True)
    stream_preference = db.Column(db.String(100), nullable=True)
    cover_url = db.Column(db.String(255), nullable=True)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'phone_number': self.phone_number,
            'avatar_url': self.avatar_url,
            'domain_preference': self.domain_preference,
            'stream_preference': self.stream_preference,
            'cover_url': self.cover_url
        }

# Backward compatible Employee table for CRUD demonstration
class Employee(db.Model):
    __tablename__ = 'employees'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    age = db.Column(db.Integer, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'age': self.age
        }

# ==========================================
# MODULE 2: JOB SEEKER DATASETS
# ==========================================

class JobSeeker(db.Model):
    __tablename__ = 'job_seekers'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    bio = db.Column(db.Text, nullable=True)
    skills_summary = db.Column(db.Text, nullable=True)
    is_verified = db.Column(db.Boolean, default=False)
    
    resumes = db.relationship('ResumeCV', backref='job_seeker', cascade="all, delete-orphan")
    education_records = db.relationship('Education', backref='job_seeker', cascade="all, delete-orphan")
    work_experiences = db.relationship('WorkExperience', backref='job_seeker', cascade="all, delete-orphan")
    skills = db.relationship('Skill', backref='job_seeker', cascade="all, delete-orphan")
    certificates = db.relationship('Certificate', backref='job_seeker', cascade="all, delete-orphan")
    languages = db.relationship('Language', backref='job_seeker', cascade="all, delete-orphan")
    identifications = db.relationship('IdentificationDoc', backref='job_seeker', cascade="all, delete-orphan")
    applications = db.relationship('Application', backref='job_seeker', cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'bio': self.bio,
            'skills_summary': self.skills_summary,
            'is_verified': self.is_verified
        }

class ResumeCV(db.Model):
    __tablename__ = 'resumes_cv'
    id = db.Column(db.Integer, primary_key=True)
    job_seeker_id = db.Column(db.Integer, db.ForeignKey('job_seekers.id'), nullable=False)
    file_path = db.Column(db.String(255), nullable=False)
    is_primary = db.Column(db.Boolean, default=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

class Education(db.Model):
    __tablename__ = 'education'
    id = db.Column(db.Integer, primary_key=True)
    job_seeker_id = db.Column(db.Integer, db.ForeignKey('job_seekers.id'), nullable=False)
    institution = db.Column(db.String(150), nullable=False)
    degree = db.Column(db.String(150), nullable=False)
    field_of_study = db.Column(db.String(100), nullable=True)
    start_date = db.Column(db.Date, nullable=True)
    end_date = db.Column(db.Date, nullable=True)

class WorkExperience(db.Model):
    __tablename__ = 'work_experience'
    id = db.Column(db.Integer, primary_key=True)
    job_seeker_id = db.Column(db.Integer, db.ForeignKey('job_seekers.id'), nullable=False)
    company_name = db.Column(db.String(150), nullable=False)
    job_title = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, nullable=True)
    start_date = db.Column(db.Date, nullable=True)
    end_date = db.Column(db.Date, nullable=True)

class Skill(db.Model):
    __tablename__ = 'skills'
    id = db.Column(db.Integer, primary_key=True)
    job_seeker_id = db.Column(db.Integer, db.ForeignKey('job_seekers.id'), nullable=False)
    skill_name = db.Column(db.String(100), nullable=False)
    proficiency_level = db.Column(db.String(50), nullable=True)

class Certificate(db.Model):
    __tablename__ = 'certificates'
    id = db.Column(db.Integer, primary_key=True)
    job_seeker_id = db.Column(db.Integer, db.ForeignKey('job_seekers.id'), nullable=False)
    certificate_name = db.Column(db.String(150), nullable=False)
    issuing_authority = db.Column(db.String(150), nullable=True)
    issue_date = db.Column(db.Date, nullable=True)

class Language(db.Model):
    __tablename__ = 'languages'
    id = db.Column(db.Integer, primary_key=True)
    job_seeker_id = db.Column(db.Integer, db.ForeignKey('job_seekers.id'), nullable=False)
    language_name = db.Column(db.String(50), nullable=False)
    proficiency = db.Column(db.String(50), nullable=True)

class IdentificationDoc(db.Model):
    __tablename__ = 'identification_docs'
    id = db.Column(db.Integer, primary_key=True)
    job_seeker_id = db.Column(db.Integer, db.ForeignKey('job_seekers.id'), nullable=False)
    doc_type = db.Column(db.String(50), nullable=False)
    file_path = db.Column(db.String(255), nullable=False)
    verified_at = db.Column(db.DateTime, nullable=True)

# ==========================================
# MODULE 3: EMPLOYER / RECRUITER DATASETS
# ==========================================

class Company(db.Model):
    __tablename__ = 'sq_companies'
    id = db.Column(db.Integer, primary_key=True)
    company_name = db.Column(db.String(150), unique=True, nullable=False)
    website = db.Column(db.String(150), nullable=True)
    logo_url = db.Column(db.String(255), nullable=True)
    description = db.Column(db.Text, nullable=True)
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    recruiters = db.relationship('Recruiter', backref='company', cascade="all, delete-orphan")
    documents = db.relationship('CompanyDocument', backref='company', cascade="all, delete-orphan")
    jobs = db.relationship('Job', backref='company', cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'company_name': self.company_name,
            'website': self.website,
            'logo_url': self.logo_url,
            'is_verified': self.is_verified
        }

class Recruiter(db.Model):
    __tablename__ = 'recruiters'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    company_id = db.Column(db.Integer, db.ForeignKey('sq_companies.id'), nullable=False)
    job_title = db.Column(db.String(100), nullable=True)

class CompanyDocument(db.Model):
    __tablename__ = 'company_documents'
    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.Integer, db.ForeignKey('sq_companies.id'), nullable=False)
    doc_type = db.Column(db.String(50), nullable=False)
    file_path = db.Column(db.String(255), nullable=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

# ==========================================
# MODULE 4: JOB POSTING WORKFLOW
# ==========================================

class JobCategory(db.Model):
    __tablename__ = 'job_categories'
    id = db.Column(db.Integer, primary_key=True)
    category_name = db.Column(db.String(100), unique=True, nullable=False)

class JobLocation(db.Model):
    __tablename__ = 'job_locations'
    id = db.Column(db.Integer, primary_key=True)
    location_name = db.Column(db.String(100), unique=True, nullable=False)

class Job(db.Model):
    __tablename__ = 'sq_jobs'
    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.Integer, db.ForeignKey('sq_companies.id'), nullable=False)
    category_id = db.Column(db.Integer, db.ForeignKey('job_categories.id'), nullable=False)
    location_id = db.Column(db.Integer, db.ForeignKey('job_locations.id'), nullable=False)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=False)
    salary_range = db.Column(db.String(100), nullable=True)
    status = db.Column(db.String(50), default='Active')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    category = db.relationship('JobCategory', backref=db.backref('jobs', lazy=True))
    location = db.relationship('JobLocation', backref=db.backref('jobs', lazy=True))
    requirements = db.relationship('JobRequirement', backref='job', cascade="all, delete-orphan")
    benefits = db.relationship('JobBenefit', backref='job', cascade="all, delete-orphan")
    applications = db.relationship('Application', backref='job', cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'company': self.company.company_name if self.company else None,
            'title': self.title,
            'category': self.category.category_name if self.category else None,
            'location': self.location.location_name if self.location else None,
            'status': self.status,
            'created_at': self.created_at.isoformat()
        }

class JobRequirement(db.Model):
    __tablename__ = 'job_requirements'
    id = db.Column(db.Integer, primary_key=True)
    job_id = db.Column(db.Integer, db.ForeignKey('sq_jobs.id'), nullable=False)
    requirement_desc = db.Column(db.Text, nullable=False)

class JobBenefit(db.Model):
    __tablename__ = 'job_benefits'
    id = db.Column(db.Integer, primary_key=True)
    job_id = db.Column(db.Integer, db.ForeignKey('sq_jobs.id'), nullable=False)
    benefit_desc = db.Column(db.Text, nullable=False)

# ==========================================
# MODULE 5: APPLICATION WORKFLOW
# ==========================================

class ApplicationStatus(db.Model):
    __tablename__ = 'application_status'
    id = db.Column(db.Integer, primary_key=True)
    status_name = db.Column(db.String(50), unique=True, nullable=False)

class Application(db.Model):
    __tablename__ = 'sq_applications'
    id = db.Column(db.Integer, primary_key=True)
    job_id = db.Column(db.Integer, db.ForeignKey('sq_jobs.id'), nullable=False)
    job_seeker_id = db.Column(db.Integer, db.ForeignKey('job_seekers.id'), nullable=False)
    status_id = db.Column(db.Integer, db.ForeignKey('application_status.id'), nullable=False)
    cover_letter = db.Column(db.Text, nullable=True)
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow)

    status = db.relationship('ApplicationStatus', backref=db.backref('sq_applications', lazy=True))
    shortlists = db.relationship('Shortlist', backref='application', cascade="all, delete-orphan")
    interviews = db.relationship('Interview', backref='application', cascade="all, delete-orphan")

class Shortlist(db.Model):
    __tablename__ = 'shortlists'
    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(db.Integer, db.ForeignKey('sq_applications.id'), nullable=False)
    added_at = db.Column(db.DateTime, default=datetime.utcnow)

class Interview(db.Model):
    __tablename__ = 'interviews'
    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(db.Integer, db.ForeignKey('sq_applications.id'), nullable=False)
    interview_date = db.Column(db.DateTime, nullable=False)
    interview_type = db.Column(db.String(50), nullable=True)
    meeting_link = db.Column(db.String(255), nullable=True)

class Message(db.Model):
    __tablename__ = 'messages'
    id = db.Column(db.Integer, primary_key=True)
    sender_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    receiver_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    message_text = db.Column(db.Text, nullable=False)
    sent_at = db.Column(db.DateTime, default=datetime.utcnow)

# ==========================================
# MODULE 6: OPPORTUNITY PUBLISHING
# ==========================================

class Tender(db.Model):
    __tablename__ = 'sq_tenders'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    organization = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=False)
    closing_date = db.Column(db.Date, nullable=True)

class Course(db.Model):
    __tablename__ = 'courses'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    provider = db.Column(db.String(150), nullable=False)
    duration = db.Column(db.String(50), nullable=True)
    link = db.Column(db.String(255), nullable=True)

class Scholarship(db.Model):
    __tablename__ = 'scholarships'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    institution = db.Column(db.String(150), nullable=False)
    link = db.Column(db.String(255), nullable=True)

class Event(db.Model):
    __tablename__ = 'events'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    event_date = db.Column(db.DateTime, nullable=False)
    location = db.Column(db.String(150), nullable=True)

# ==========================================
# MODULE 7: PLATFORM ADMINISTRATION
# ==========================================

class Notification(db.Model):
    __tablename__ = 'notifications'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    content = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class AuditLog(db.Model):
    __tablename__ = 'audit_logs'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    action = db.Column(db.String(255), nullable=False)
    ip_address = db.Column(db.String(50), nullable=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

class Subscription(db.Model):
    __tablename__ = 'subscriptions'
    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.Integer, db.ForeignKey('sq_companies.id'), nullable=False)
    plan_name = db.Column(db.String(50), nullable=False)
    status = db.Column(db.String(50), default='Active')
    start_date = db.Column(db.DateTime, default=datetime.utcnow)
    end_date = db.Column(db.DateTime, nullable=True)

class Report(db.Model):
    __tablename__ = 'reports'
    id = db.Column(db.Integer, primary_key=True)
    report_name = db.Column(db.String(100), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
