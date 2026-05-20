from flask import Flask, request, jsonify
from flask_cors import CORS
from models import db, Employee, User, UserRole, Profile
import os
import datetime
import jwt
from functools import wraps
import logging
import sys

# Configure logging to both stdout and backend.log
log_format = '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
log_file = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'backend.log')

logging.basicConfig(
    level=logging.INFO,
    format=log_format,
    handlers=[
        logging.FileHandler(log_file, mode='a', encoding='utf-8'),
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Database Configuration
db_uri = os.environ.get('DATABASE_URL')
if not db_uri:
    db_host = os.environ.get('MYSQL_HOST', 'localhost')
    db_user = os.environ.get('MYSQL_USER', 'shaqo_admin')
    db_pass = os.environ.get('MYSQL_PASSWORD', 'shaqonetpwd123!')
    db_name = os.environ.get('MYSQL_DATABASE', 'shaqonet')
    db_uri = f'mysql+pymysql://{db_user}:{db_pass}@{db_host}/{db_name}'

app.config['SQLALCHEMY_DATABASE_URI'] = db_uri
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'super-secret-key-123')

db.init_app(app)

# Create tables and seed roles
with app.app_context():
    db.create_all()
    roles = ['super_admin', 'staff', 'employer', 'candidate']
    for r_name in roles:
        existing = UserRole.query.filter_by(role_name=r_name).first()
        if not existing:
            role = UserRole(role_name=r_name)
            db.session.add(role)
    db.session.commit()

# --- Authentication & User Management Endpoints ---

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(" ")[1]
        if not token:
            return jsonify({'message': 'Token is missing!'}), 401
        try:
            data = jwt.decode(token, app.config['SECRET_KEY'], algorithms=["HS256"])
            current_user = User.query.get(data['user_id'])
            if not current_user or not current_user.is_active:
                return jsonify({'message': 'Invalid or inactive user!'}), 401
        except Exception as e:
            return jsonify({'message': 'Token is invalid!', 'error': str(e)}), 401
        return f(current_user, *args, **kwargs)
    return decorated

def role_required(*allowed_roles):
    def decorator(f):
        @wraps(f)
        def decorated_function(current_user, *args, **kwargs):
            if not current_user.role or current_user.role.role_name not in allowed_roles:
                return jsonify({'message': 'Access denied: Insufficient permissions'}), 403
            return f(current_user, *args, **kwargs)
        return decorated_function
    return decorator

@app.route('/api/users/register', methods=['POST'])
def register():
    data = request.json
    if not data or 'email' not in data or 'password' not in data or 'name' not in data:
        return jsonify({'message': 'Name, email, and password are required'}), 400
    
    email = data['email']
    password = data['password']
    name = data['name']
    role_name = data.get('role', 'candidate').lower().replace(' ', '_')
    
    # Map selection if friendly name is used
    if 'employer' in role_name or 'recruiter' in role_name or 'company' in role_name:
        role_name = 'employer'
    elif 'admin' in role_name:
        role_name = 'super_admin'
    elif 'staff' in role_name:
        role_name = 'staff'
    else:
        role_name = 'candidate'
        
    role = UserRole.query.filter_by(role_name=role_name).first()
    if not role:
        return jsonify({'message': 'Role not found'}), 400
        
    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        return jsonify({'message': 'Email already registered'}), 400
        
    new_user = User(email=email, role_id=role.id)
    new_user.set_password(password)
    db.session.add(new_user)
    db.session.commit()
    
    # Split full name
    parts = name.split(' ', 1)
    first_name = parts[0]
    last_name = parts[1] if len(parts) > 1 else ''
    
    profile = Profile(
        user_id=new_user.id,
        first_name=first_name,
        last_name=last_name,
        domain_preference=data.get('domain_preference'),
        stream_preference=data.get('stream_preference')
    )
    db.session.add(profile)
    db.session.commit()
    
    user_data = {
        'id': new_user.id,
        'email': new_user.email,
        'name': name,
        'role': role.role_name,
        'profile': profile.to_dict()
    }
    
    token = jwt.encode({
        'user_id': new_user.id,
        'role': role.role_name,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm="HS256")
    
    return jsonify({'message': 'User registered successfully', 'user': user_data, 'token': token}), 201

@app.route('/api/users/login', methods=['POST'])
def login():
    data = request.json
    if not data or 'email' not in data or 'password' not in data:
        return jsonify({'message': 'Email and password are required'}), 400
        
    email = data['email']
    password = data['password']
    
    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'message': 'Invalid email or password'}), 401
        
    if not user.is_active:
        return jsonify({'message': 'Account is deactivated'}), 401
        
    name = "User"
    profile_dict = {}
    if user.profile:
        name = f"{user.profile.first_name} {user.profile.last_name}".strip()
        profile_dict = user.profile.to_dict()
        
    user_data = {
        'id': user.id,
        'email': user.email,
        'name': name,
        'role': user.role.role_name if user.role else 'candidate',
        'profile': profile_dict
    }
    
    token = jwt.encode({
        'user_id': user.id,
        'role': user.role.role_name if user.role else 'candidate',
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
    }, app.config['SECRET_KEY'], algorithm="HS256")
    
    return jsonify({'message': 'Login successful', 'user': user_data, 'token': token}), 200

@app.route('/api/users/google-login', methods=['POST'])
def google_login():
    # Development SSO bypass / sync endpoint
    email = "alexander.sterling@shaqo.net"
    name = "Alexander Sterling"
    
    role = UserRole.query.filter_by(role_name='candidate').first()
    user = User.query.filter_by(email=email).first()
    if not user:
        user = User(email=email, role_id=role.id if role else 4, name=name)
        user.set_password("google-sso-bypass-security")
        db.session.add(user)
        db.session.commit()
        
        profile = Profile(
            user_id=user.id,
            first_name="Alexander",
            last_name="Sterling",
            domain_preference="Product & Design",
            stream_preference="Jobs Focus"
        )
        db.session.add(profile)
        db.session.commit()
        
    profile_dict = user.profile.to_dict() if user.profile else {}
    user_data = {
        'id': user.id,
        'email': user.email,
        'name': user.name or name,
        'role': user.role.role_name if user.role else 'candidate',
        'profile': profile_dict
    }
    
    return jsonify({'message': 'Google authentication successful', 'user': user_data}), 200

# --- Existing Employee CRUD Endpoints ---

@app.route('/api/employees', methods=['GET'])
def get_employees():
    employees = Employee.query.all()
    return jsonify([emp.to_dict() for emp in employees]), 200

@app.route('/api/employees', methods=['POST'])
def add_employee():
    data = request.json
    if not data or 'name' not in data or 'age' not in data:
        return jsonify({'error': 'Name and age are required'}), 400
    
    new_emp = Employee(name=data['name'], age=data['age'])
    db.session.add(new_emp)
    db.session.commit()
    
    return jsonify(new_emp.to_dict()), 201

@app.route('/api/employees/<int:id>', methods=['PUT'])
def update_employee(id):
    emp = Employee.query.get_or_404(id)
    data = request.json
    
    if 'name' in data:
        emp.name = data['name']
    if 'age' in data:
        emp.age = data['age']
        
    db.session.commit()
    return jsonify(emp.to_dict()), 200

@app.route('/api/employees/<int:id>', methods=['DELETE'])
def delete_employee(id):
    emp = Employee.query.get_or_404(id)
    db.session.delete(emp)
    db.session.commit()
    
    return jsonify({'message': 'Employee deleted successfully'}), 200

# --- User Management API (Super Admin) ---

@app.route('/api/admin/users', methods=['GET'])
@token_required
@role_required('super_admin')
def admin_get_users(current_user):
    users = User.query.all()
    return jsonify([u.to_dict() for u in users]), 200

@app.route('/api/admin/users', methods=['POST'])
@token_required
@role_required('super_admin')
def admin_create_user(current_user):
    data = request.json
    if not data or 'email' not in data or 'password' not in data or 'role' not in data:
        return jsonify({'message': 'Email, password, and role are required'}), 400
        
    email = data['email']
    password = data['password']
    role_name = data['role'].lower().replace(' ', '_')
    
    if role_name not in ['staff', 'employer', 'candidate']:
        return jsonify({'message': 'Invalid role. Can only create staff, employer, or candidate.'}), 400
        
    role = UserRole.query.filter_by(role_name=role_name).first()
    if not role:
        return jsonify({'message': 'Role not found in DB'}), 400
        
    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Email already registered'}), 400
        
    new_user = User(email=email, role_id=role.id)
    new_user.set_password(password)
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify(new_user.to_dict()), 201

@app.route('/api/admin/users/<int:id>', methods=['PUT'])
@token_required
@role_required('super_admin')
def admin_update_user(current_user, id):
    user = User.query.get_or_404(id)
    data = request.json
    
    if 'role' in data:
        role_name = data['role'].lower().replace(' ', '_')
        if role_name in ['super_admin', 'staff', 'employer', 'candidate']:
            role = UserRole.query.filter_by(role_name=role_name).first()
            if role:
                user.role_id = role.id
    
    if 'is_active' in data:
        user.is_active = bool(data['is_active'])
        
    db.session.commit()
    return jsonify(user.to_dict()), 200

# --- Admin Database GUI & Console Endpoints ---

@app.route('/api/admin/stats', methods=['GET'])
def get_admin_stats():
    try:
        from models import User, Profile, Company, Job, Application, Employee
        stats = {
            'users': db.session.query(db.func.count(User.id)).scalar() or 0,
            'profiles': db.session.query(db.func.count(Profile.id)).scalar() or 0,
            'sq_companies': db.session.query(db.func.count(Company.id)).scalar() or 0,
            'sq_jobs': db.session.query(db.func.count(Job.id)).scalar() or 0,
            'sq_applications': db.session.query(db.func.count(Application.id)).scalar() or 0,
            'employees': db.session.query(db.func.count(Employee.id)).scalar() or 0
        }
        return jsonify(stats), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/table/<string:table_name>', methods=['GET'])
def get_admin_table_data(table_name):
    try:
        from sqlalchemy import text
        # Clean table name input to prevent SQL injection
        safe_table_name = "".join([c for c in table_name if c.isalnum() or c == '_'])
        
        result = db.session.execute(text(f"SELECT * FROM {safe_table_name} LIMIT 100"))
        columns = list(result.keys())
        rows = []
        for r in result.fetchall():
            row_dict = {}
            for col, val in zip(columns, r):
                # Format datetimes/dates for json serializability
                if isinstance(val, (datetime.datetime, datetime.date)):
                    row_dict[col] = val.isoformat()
                else:
                    row_dict[col] = val
            rows.append(row_dict)
            
        return jsonify({
            'table': safe_table_name,
            'columns': columns,
            'rows': rows
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/logs', methods=['GET'])
def get_admin_logs():
    try:
        log_path = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'backend.log')
        if not os.path.exists(log_path):
            return jsonify({'logs': 'Log file not found'}), 200
            
        with open(log_path, 'r') as f:
            lines = f.readlines()
        
        last_lines = lines[-100:]
        return jsonify({'logs': "".join(last_lines)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/profile/update', methods=['POST'])
def update_profile():
    data = request.json
    print("LOG: update_profile request data =", data)
    if not data:
        return jsonify({'message': 'Data is required'}), 400
        
    user_id = data.get('user_id')
    email = data.get('email')
    
    user = None
    if user_id:
        try:
            user = User.query.get(int(user_id))
        except (ValueError, TypeError):
            pass
            
    if not user and email:
        user = User.query.filter_by(email=email).first()
        
    if not user:
        # Create user automatically to resolve stale session/reset DB sync!
        from models import UserRole
        role = UserRole.query.filter_by(role_name='candidate').first()
        target_email = email or "alexander.sterling@shaqo.net"
        user = User(email=target_email, role_id=role.id if role else 4)
        user.set_password("google-sso-bypass-security")
        db.session.add(user)
        db.session.commit()
        print(f"LOG: Auto-created user for stale session in MySQL: {target_email}")
        
    profile = user.profile
    if not profile:
        profile = Profile(user_id=user.id)
        db.session.add(profile)
        
    if 'first_name' in data:
        profile.first_name = data['first_name']
    if 'last_name' in data:
        profile.last_name = data['last_name']
    if 'phone_number' in data:
        profile.phone_number = data['phone_number']
    if 'domain_preference' in data:
        profile.domain_preference = data['domain_preference']
    if 'stream_preference' in data:
        profile.stream_preference = data['stream_preference']

    # Sync name in users table
    first = profile.first_name or ''
    last = profile.last_name or ''
    user.name = f"{first} {last}".strip() or "User"
        
    db.session.commit()
    
    name = f"{profile.first_name or ''} {profile.last_name or ''}".strip() or "User"
    user_data = {
        'id': user.id,
        'email': user.email,
        'name': name,
        'role': user.role.role_name if user.role else 'job_seeker',
        'profile': profile.to_dict()
    }
    return jsonify({'message': 'Profile updated successfully', 'user': user_data}), 200

import time
from werkzeug.utils import secure_filename
from flask import send_from_directory

UPLOAD_FOLDER = '/app/uploads/profile'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route('/api/users/profile/upload', methods=['POST'])
def upload_profile_image():
    if 'file' not in request.files:
        return jsonify({'message': 'No file part'}), 400
    file = request.files['file']
    if file.filename == '':
        return jsonify({'message': 'No selected file'}), 400
        
    user_id = request.form.get('user_id')
    email = request.form.get('email')
    img_type = request.form.get('type') # 'avatar' or 'cover'
    
    if not img_type or img_type not in ['avatar', 'cover']:
        return jsonify({'message': 'Invalid image type'}), 400
        
    user = None
    if user_id:
        try:
            user = User.query.get(int(user_id))
        except (ValueError, TypeError):
            pass
    if not user and email:
        user = User.query.filter_by(email=email).first()
        
    if not user:
        return jsonify({'message': 'User not found'}), 404
        
    profile = user.profile
    if not profile:
        profile = Profile(user_id=user.id)
        db.session.add(profile)
        
    filename = secure_filename(file.filename)
    ext = os.path.splitext(filename)[1].lower() or '.jpg'
    new_filename = f"user_{user.id}_{img_type}_{int(time.time())}{ext}"
    file_path = os.path.join(UPLOAD_FOLDER, new_filename)
    
    file.save(file_path)
    
    image_url = f"/api/users/profile/image/{new_filename}"
    
    if img_type == 'avatar':
        profile.avatar_url = image_url
    else:
        profile.cover_url = image_url
        
    db.session.commit()
    
    name = f"{profile.first_name or ''} {profile.last_name or ''}".strip() or "User"
    user_data = {
        'id': user.id,
        'email': user.email,
        'name': name,
        'role': user.role.role_name if user.role else 'candidate',
        'profile': profile.to_dict()
    }
    
    return jsonify({
        'message': f'{img_type.capitalize()} uploaded successfully',
        'url': image_url,
        'user': user_data
    }), 200

@app.route('/api/users/profile/image/<filename>', methods=['GET'])
def serve_profile_image(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)

@app.route('/api/jobs/list', methods=['GET'])
def list_jobs():
    from models import Job, Company, JobCategory, JobLocation
    
    # Check if we need to seed starter companies/jobs
    jobs_count = Job.query.count()
    if jobs_count == 0:
        company = Company.query.filter_by(company_name="Lumina Systems").first()
        if not company:
            company = Company(
                company_name="Lumina Systems",
                website="https://lumina.sys",
                description="Global intelligence platform provider."
            )
            db.session.add(company)
            db.session.commit()
            
        category = JobCategory.query.filter_by(category_name="Product & Design").first()
        if not category:
            category = JobCategory(category_name="Product & Design")
            db.session.add(category)
            db.session.commit()
            
        location = JobLocation.query.filter_by(location_name="Mogadishu, Somalia").first()
        if not location:
            location = JobLocation(location_name="Mogadishu, Somalia")
            db.session.add(location)
            db.session.commit()
            
        starter_jobs = [
            {"title": "Senior UX Architect", "salary": "$180k+"},
            {"title": "Lead Product Designer", "salary": "$165k+"},
            {"title": "Blockchain Developer", "salary": "$190k+"},
            {"title": "AI Research Engineer", "salary": "$210k+"}
        ]
        
        for job_info in starter_jobs:
            job = Job(
                title=job_info["title"],
                company_id=company.id,
                category_id=category.id,
                location_id=location.id,
                salary_range=job_info["salary"],
                description=f"Core operational role for {job_info['title']}. Work on high-impact solutions."
            )
            db.session.add(job)
        db.session.commit()
        
    all_jobs = Job.query.all()
    jobs_list = []
    for j in all_jobs:
        jobs_list.append({
            'id': j.id,
            'title': j.title,
            'company': j.company.company_name if j.company else "Lumina Systems",
            'salary': j.salary_range or "Negotiable",
            'type': "Full-time"
        })
    return jsonify(jobs_list), 200

@app.route('/api/applications/create', methods=['POST'])
def create_application():
    from models import Job, JobSeeker, Application, ApplicationStatus, User
    
    data = request.json
    print("LOG: create_application request data =", data)
    if not data:
        return jsonify({'message': 'Data is required'}), 400
        
    user_id = data.get('user_id')
    email = data.get('email')
    job_id = data.get('job_id')
    cover_letter = data.get('cover_letter', '')
    
    if not job_id:
        return jsonify({'message': 'Job ID is required'}), 400
        
    user = None
    if user_id:
        try:
            user = User.query.get(int(user_id))
        except (ValueError, TypeError):
            pass
            
    if not user and email:
        user = User.query.filter_by(email=email).first()
        
    if not user:
        return jsonify({'message': 'User session not found'}), 404
        
    seeker = JobSeeker.query.filter_by(user_id=user.id).first()
    if not seeker:
        seeker = JobSeeker(user_id=user.id, bio="Active Job Seeker")
        db.session.add(seeker)
        db.session.commit()
        
    status = ApplicationStatus.query.filter_by(status_name='Applied').first()
    if not status:
        status = ApplicationStatus(status_name='Applied')
        db.session.add(status)
        db.session.commit()
        
    new_app = Application(
        job_id=int(job_id),
        job_seeker_id=seeker.id,
        status_id=status.id,
        cover_letter=cover_letter
    )
    db.session.add(new_app)
    db.session.commit()
    
    return jsonify({
        'message': 'Application submitted successfully!',
        'application': {
            'id': new_app.id,
            'job_id': new_app.job_id,
            'submitted_at': new_app.submitted_at.isoformat()
        }
    }), 201

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)

