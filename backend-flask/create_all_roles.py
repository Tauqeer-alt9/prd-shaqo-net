from app import app, db
from models import User, UserRole

roles_to_create = {
    'staff': 'staff@shaqo.net',
    'employer': 'employer@shaqo.net',
    'candidate': 'candidate@shaqo.net'
}

with app.app_context():
    for r_name, email in roles_to_create.items():
        role = UserRole.query.filter_by(role_name=r_name).first()
        if not role:
            role = UserRole(role_name=r_name)
            db.session.add(role)
            db.session.commit()
            
        user = User.query.filter_by(email=email).first()
        if not user:
            user = User(email=email, role_id=role.id)
            user.set_password('password123')
            db.session.add(user)
            db.session.commit()
            print(f"Created: {email} | password123 | Role: {r_name}")
        else:
            user.role_id = role.id
            user.set_password('password123')
            db.session.commit()
            print(f"Updated: {email} | password123 | Role: {r_name}")

