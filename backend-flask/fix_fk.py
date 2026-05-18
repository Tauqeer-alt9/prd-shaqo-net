from app import app, db
from sqlalchemy import text

with app.app_context():
    try:
        db.session.execute(text("SET FOREIGN_KEY_CHECKS=0"))
        db.session.execute(text("ALTER TABLE users DROP FOREIGN KEY users_ibfk_1"))
        db.session.commit()
        print("Dropped old foreign key constraint")
    except Exception as e:
        print(f"Error dropping constraint: {e}")
        db.session.rollback()

