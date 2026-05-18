from app import app, db
from sqlalchemy import text

with app.app_context():
    try:
        db.session.execute(text("ALTER TABLE profiles ADD COLUMN first_name VARCHAR(100) NULL"))
        db.session.execute(text("ALTER TABLE profiles ADD COLUMN last_name VARCHAR(100) NULL"))
        db.session.execute(text("ALTER TABLE profiles ADD COLUMN phone_number VARCHAR(20) NULL"))
        db.session.execute(text("ALTER TABLE profiles ADD COLUMN avatar_url VARCHAR(255) NULL"))
        db.session.execute(text("ALTER TABLE profiles ADD COLUMN domain_preference VARCHAR(100) NULL"))
        db.session.execute(text("ALTER TABLE profiles ADD COLUMN stream_preference VARCHAR(100) NULL"))
        db.session.commit()
        print("Added profile columns")
    except Exception as e:
        print(f"Error: {e}")
        db.session.rollback()

