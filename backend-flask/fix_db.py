from app import app, db
from sqlalchemy import text

with app.app_context():
    try:
        db.session.execute(text("ALTER TABLE users ADD COLUMN password_hash VARCHAR(256)"))
        db.session.commit()
        print("Added password_hash")
    except Exception as e:
        print(f"Error adding password_hash: {e}")
        db.session.rollback()

    try:
        db.session.execute(text("ALTER TABLE users ADD COLUMN is_active BOOLEAN DEFAULT TRUE"))
        db.session.commit()
        print("Added is_active")
    except Exception as e:
        print(f"Error adding is_active: {e}")
        db.session.rollback()

