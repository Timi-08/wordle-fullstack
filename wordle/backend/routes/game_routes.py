"""
REST endpoints for Wordle game operations.

GET  /new-game          – start a new game
POST /guess             – submit a guess
GET  /game/<id>         – get full game state
GET  /daily             – today's daily challenge word info (no secret revealed)
"""
from flask import Blueprint, jsonify, request

from services.game_service import (
    create_new_game,
    get_game,
    submit_guess,
)

game_bp = Blueprint("game", __name__)


def _error(message: str, status: int = 400):
    return jsonify({"error": message}), status


# ── GET /new-game ─────────────────────────────────────────────────────────────

@game_bp.route("/new-game", methods=["GET"])
def new_game():
    """
    Start a new game.

    Query params:
        mode (optional) – "practice" (default) | "daily"
    """
    mode = request.args.get("mode", "practice")
    if mode not in ("practice", "daily"):
        return _error('mode must be "practice" or "daily".')

    game = create_new_game(mode=mode)
    return jsonify(game.to_dict()), 201


# ── POST /guess ───────────────────────────────────────────────────────────────

@game_bp.route("/guess", methods=["POST"])
def guess():
    """
    Submit a guess for a running game.

    Body (JSON):
        gameId  : int
        guess   : str
    """
    data = request.get_json(silent=True)
    if not data:
        return _error("Request body must be JSON.")

    game_id = data.get("gameId")
    word = data.get("guess", "")

    if game_id is None:
        return _error("gameId is required.")
    if not word:
        return _error("guess is required.")

    try:
        result = submit_guess(game_id, word)
    except ValueError as exc:
        return _error(str(exc))

    return jsonify(result), 200


# ── GET /game/<id> ────────────────────────────────────────────────────────────

@game_bp.route("/game/<int:game_id>", methods=["GET"])
def get_game_state(game_id: int):
    """Return the full state of a game."""
    game = get_game(game_id)
    if game is None:
        return _error(f"Game {game_id} not found.", 404)
    return jsonify(game.to_dict()), 200
