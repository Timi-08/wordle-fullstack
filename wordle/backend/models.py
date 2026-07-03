"""
SQLAlchemy models for the Wordle game.

Models:
    Game  – one Wordle session (word, status, timestamps)
    Guess – each attempt made within a game
"""
from datetime import datetime, timezone
import json
from database import db


class Game(db.Model):
    """Represents a single Wordle game session."""
    __tablename__ = "games"

    id = db.Column(db.Integer, primary_key=True)
    secret_word = db.Column(db.String(10), nullable=False)
    status = db.Column(
        db.String(20),
        nullable=False,
        default="playing"
    )  # playing | won | lost
    mode = db.Column(db.String(20), nullable=False, default="practice")
    # daily | practice
    daily_date = db.Column(db.String(10), nullable=True)
    # YYYY-MM-DD, only for daily games
    created_at = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc)
    )

    guesses = db.relationship(
        "Guess", back_populates="game", cascade="all, delete-orphan"
    )

    MAX_GUESSES = 6
    WORD_LENGTH = 5

    def to_dict(self, reveal_word: bool = False) -> dict:
        """Serialize the game to a JSON-safe dict."""
        guesses_data = [g.to_dict() for g in self.guesses]
        data = {
            "gameId": self.id,
            "wordLength": self.WORD_LENGTH,
            "maxGuesses": self.MAX_GUESSES,
            "attemptsRemaining": self.MAX_GUESSES - len(self.guesses),
            "status": self.status,
            "mode": self.mode,
            "guesses": guesses_data,
            "createdAt": self.created_at.isoformat(),
        }
        if self.daily_date:
            data["dailyDate"] = self.daily_date
        # Reveal secret word when game is over or caller explicitly requests it
        if reveal_word or self.status in ("won", "lost"):
            data["secretWord"] = self.secret_word
        return data


class Guess(db.Model):
    """Represents a single guess attempt within a game."""
    __tablename__ = "guesses"

    id = db.Column(db.Integer, primary_key=True)
    game_id = db.Column(
        db.Integer, db.ForeignKey("games.id"), nullable=False
    )
    guess = db.Column(db.String(10), nullable=False)
    # JSON-encoded list of color strings, e.g. ["green","gray","yellow",...]
    feedback = db.Column(db.Text, nullable=False)
    created_at = db.Column(
        db.DateTime,
        nullable=False,
        default=lambda: datetime.now(timezone.utc)
    )

    game = db.relationship("Game", back_populates="guesses")

    def get_feedback(self) -> list[str]:
        """Return feedback as a Python list."""
        return json.loads(self.feedback)

    def set_feedback(self, feedback_list: list[str]):
        """Store a feedback list as JSON."""
        self.feedback = json.dumps(feedback_list)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "guess": self.guess,
            "feedback": self.get_feedback(),
        }
