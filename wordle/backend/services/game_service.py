"""
Game service – all business logic for creating and playing Wordle games.
"""
import random
from datetime import date

from database import db
from models import Game, Guess
from services.feedback import compute_feedback
from utils.words import get_secret_words, is_valid_word


def create_new_game(mode: str = "practice") -> Game:
    """
    Create and persist a new game.

    mode : "practice" | "daily"
        Daily games always use the same deterministic word for today.
    """
    today_str = date.today().isoformat()

    if mode == "daily":
        existing = (
            Game.query
            .filter_by(mode="daily", daily_date=today_str)
            .order_by(Game.id.asc())
            .first()
        )
        if existing:
            return existing
        words = get_secret_words()
        rng = random.Random(today_str)
        secret = rng.choice(words)
        game = Game(secret_word=secret, mode="daily", daily_date=today_str)
    else:
        secret = random.choice(get_secret_words())
        game = Game(secret_word=secret, mode="practice")

    db.session.add(game)
    db.session.commit()
    return game


def get_game(game_id: int) -> Game | None:
    """Return a game by primary key, or None if not found."""
    return db.session.get(Game, game_id)


def submit_guess(game_id: int, word: str) -> dict:
    """
    Validate and score a guess.

    Returns a dict with: guess, result, attemptsRemaining, status
    Raises ValueError on invalid input.
    """
    game = get_game(game_id)
    if game is None:
        raise ValueError(f"Game {game_id} not found.")

    if game.status != "playing":
        raise ValueError(f"Game is already {game.status}.")

    word = word.upper().strip()

    if len(word) != Game.WORD_LENGTH:
        raise ValueError(f"Guess must be exactly {Game.WORD_LENGTH} letters.")

    if not word.isalpha():
        raise ValueError("Guess must contain only letters.")

    if not is_valid_word(word):
        raise ValueError(f'"{word}" is not in the word list.')

    feedback = compute_feedback(game.secret_word, word)

    # Persist the guess
    guess_obj = Guess(game_id=game_id, guess=word)
    guess_obj.set_feedback(feedback)
    db.session.add(guess_obj)
    db.session.flush()   # write to DB within this transaction so the PK is assigned

    # Count total guesses (including this one) by querying directly
    total_guesses = db.session.query(Guess).filter_by(game_id=game_id).count()

    # Determine new game status
    if all(c == "green" for c in feedback):
        game.status = "won"
    elif total_guesses >= Game.MAX_GUESSES:
        game.status = "lost"

    db.session.commit()

    result = {
        "guess": word,
        "feedback": feedback,
        "result": feedback,
        "attemptsRemaining": Game.MAX_GUESSES - total_guesses,
        "status": game.status,
    }
    if game.status in ("won", "lost"):
        result["secretWord"] = game.secret_word
    return result
