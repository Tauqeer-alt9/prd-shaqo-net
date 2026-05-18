from app import app, db
from sqlalchemy import text

with app.app_context():
    try:
        db.session.execute(text("ALTER TABLE users MODIFY password VARCHAR(255) NULL"))
        db.session.commit()
        print("Modified password column")
    except Exception as e:
        print(f"Error modifying password: {e}")
        db.session.rollback()

