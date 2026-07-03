"""
Wordle feedback algorithm.

Mirrors the official NYT Wordle logic exactly:
  1. First pass  → mark exact matches (green)
  2. Second pass → mark yellow / gray using remaining letter counts
"""
from collections import Counter


WORD_LENGTH = 5

Feedback = list[str]  # list of "green" | "yellow" | "gray"


def compute_feedback(secret: str, guess: str) -> Feedback:
    """
    Return a list of colour strings for each letter in *guess* compared to
    *secret*.  Both strings must already be upper-cased and exactly 5 letters.

    Algorithm
    ---------
    Pass 1 – scan left-to-right; for every position where guess[i] == secret[i]
             mark green and remove that letter from the "available pool".
    Pass 2 – for the remaining positions, check whether the guessed letter
             still exists in the available pool:
               • yes → yellow (decrement the pool)
               • no  → gray

    This ensures that when the secret has fewer occurrences of a letter than
    the guess, the leftmost matches are preferred (matching official behaviour).

    Example
    -------
    Secret: APPLE   Guess: PEPPY
    Pool after pass 1:  {'A':1, 'P':1, 'L':1, 'E':1}  (second P is green)
    Pass 2:
      pos 0 P → pool has P(1)  → yellow,  pool P→0
      pos 1 E → pool has E(1)  → yellow,  pool E→0
      pos 3 P → pool has P(0)  → gray
      result: ["yellow", "yellow", "green", "gray", "gray"]
    """
    assert len(secret) == WORD_LENGTH, "secret must be 5 letters"
    assert len(guess) == WORD_LENGTH, "guess must be 5 letters"

    result: Feedback = ["gray"] * WORD_LENGTH

    # Build a pool of unmatched secret letters
    available: Counter = Counter(secret)

    # Pass 1 – exact matches
    for i in range(WORD_LENGTH):
        if guess[i] == secret[i]:
            result[i] = "green"
            available[guess[i]] -= 1  # consume from pool

    # Pass 2 – yellow / gray
    for i in range(WORD_LENGTH):
        if result[i] == "green":
            continue  # already handled
        letter = guess[i]
        if available[letter] > 0:
            result[i] = "yellow"
            available[letter] -= 1
        # else: stays "gray"

    return result
