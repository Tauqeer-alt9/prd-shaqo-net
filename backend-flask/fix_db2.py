from app import app, db
from sqlalchemy import text

with app.app_context():
    try:
        db.session.execute(text("ALTER TABLE users MODIFY name VARCHAR(255) NULL"))
        db.session.commit()
        print("Modified name column")
    except Exception as e:
        print(f"Error modifying name: {e}")
        db.session.rollback()

