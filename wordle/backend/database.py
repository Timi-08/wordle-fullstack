"""
Database initialization and session management.
"""
from flask_sqlalchemy import SQLAlchemy

# Single shared SQLAlchemy instance used across the app
db = SQLAlchemy()


def init_db(app):
    """Initialize the database with the Flask app."""
    db.init_app(app)
    with app.app_context():
        db.create_all()
