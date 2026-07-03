"""
Wordle Backend – Flask application entry point.

Run:
    python app.py
"""
from flask import Flask
from flask_cors import CORS

from config import get_config
from database import init_db
from routes.game_routes import game_bp


def create_app():
    """Application factory."""
    app = Flask(__name__)
    app.config.from_object(get_config())

    # Allow requests from the Vite dev server and any local origin
    CORS(app, resources={r"/*": {"origins": "*"}})

    # Register blueprints
    app.register_blueprint(game_bp)

    # Initialise DB tables
    init_db(app)

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
