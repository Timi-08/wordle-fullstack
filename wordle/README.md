# 🟩 Wordle Clone – Full Stack (Python + React)

A production-quality Wordle clone with a **Flask** backend and a **React/Vite** frontend.

## Tech Stack

| Layer    | Tech |
|----------|------|
| Backend  | Python 3.12+, Flask, SQLAlchemy, SQLite |
| Frontend | React 18, Vite, CSS Modules, Axios |

---

## Quick Start

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

The API runs at **http://localhost:5000**.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app opens at **http://localhost:3000**.

---

## Project Structure

```
wordle/
├── backend/
│   ├── app.py              # Flask app factory & entry point
│   ├── config.py           # Environment configuration
│   ├── database.py         # SQLAlchemy init
│   ├── models.py           # Game & Guess ORM models
│   ├── requirements.txt
│   ├── routes/
│   │   └── game_routes.py  # REST endpoints
│   ├── services/
│   │   ├── feedback.py     # Wordle feedback algorithm
│   │   └── game_service.py # Business logic
│   └── utils/
│       └── words.py        # Word lists
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── components/
        │   ├── Board.jsx       # 6×5 tile grid
        │   ├── Tile.jsx        # Individual letter tile
        │   ├── Keyboard.jsx    # Virtual keyboard
        │   ├── Header.jsx      # Top bar
        │   ├── Toast.jsx       # Notification banners
        │   ├── GameOver.jsx    # Win/lose modal
        │   ├── StatsModal.jsx  # Statistics panel
        │   └── Confetti.jsx    # Win celebration
        ├── hooks/
        │   ├── useWordle.js    # Core game state
        │   └── useTimer.js     # Elapsed time
        └── services/
            ├── api.js          # Axios API client
            └── storage.js      # localStorage stats & history
```

---

## API Reference

### `GET /new-game?mode=practice|daily`
Start a new game. Returns `gameId`, `wordLength`, `maxGuesses`, `status`.

### `POST /guess`
```json
{ "gameId": 1, "guess": "CRANE" }
```
Returns feedback array (`"green"`, `"yellow"`, `"gray"`), `attemptsRemaining`, `status`.

### `GET /game/:id`
Returns full game state including all guesses and their feedback.

---

## Features

- ✅ Official Wordle duplicate-letter logic
- ✅ 6 × 5 animated board with flip, bounce & shake
- ✅ Virtual + physical keyboard (full arrow-key/Enter/Backspace support)
- ✅ Dark mode (respects system preference, persisted)
- ✅ Daily challenge (deterministic word per day) + unlimited practice
- ✅ Statistics with guess distribution bar chart
- ✅ Confetti on win
- ✅ Share results as emoji grid (clipboard)
- ✅ Elapsed timer
- ✅ Toast notifications
- ✅ Fully responsive + mobile-friendly
- ✅ ARIA labels for accessibility
- ✅ Respects `prefers-reduced-motion`
