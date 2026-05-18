from app import app, db
from models import User, UserRole

with app.app_context():
    role = UserRole.query.filter_by(role_name='super_admin').first()
    if not role:
        role = UserRole(role_name='super_admin')
        db.session.add(role)
        db.session.commit()
    
    admin_email = "admin@shaqo.net"
    admin_pass = "admin123"
    
    user = User.query.filter_by(email=admin_email).first()
    if not user:
        user = User(email=admin_email, role_id=role.id)
        user.set_password(admin_pass)
        db.session.add(user)
        db.session.commit()
        print(f"Created new super_admin: {admin_email} / {admin_pass}")
    else:
        user.role_id = role.id
        user.set_password(admin_pass)
        db.session.commit()
        print(f"Updated existing super_admin: {admin_email} / {admin_pass}")

