# WordWeave Server

The WordWeave Server is the backend engine responsible for game logic, puzzle generation, matchmaking, and real-time communication between players.

It manages rooms, validates word submissions, tracks scores, and ensures fair gameplay.

---

## Features

### Multiplayer Engine

* Real-time communication using WebSockets
* Supports both private rooms and random matchmaking
* Handles multiple players per room

---

### Puzzle Generation System

* Dynamically generates puzzles for each match
* Provides a set of letters and valid word combinations
* Ensures infinite gameplay without repetition

---

### Game Logic

* Validates player submissions
* Tracks individual player progress
* Maintains scoreboards per room
* Determines game winner

---

### Hint System

* Tracks extra (non-puzzle) valid words
* Unlocks hints after defined progress
* Generates partial word hints dynamically

---

### Anti-Cheat Mechanism

* Hides opponent word submissions
* Shares only score data between players
* Ensures fair and competitive gameplay

---

## Tech Stack

* Node.js
* Express.js
* Socket.io

---

## Project Structure

```id="90boc8"
server/
│
├── index.js
├── package.json
```

---

## Installation

```bash id="1bg8i7"
cd server
npm install
node index.js
```

---

## How It Works

1. Players connect to the server
2. Server assigns players to rooms or matchmaking queue
3. A puzzle is generated and shared with all players
4. Players submit words simultaneously
5. Server validates submissions and updates scores
6. Game ends when a player completes the puzzle

---

## Notes

* Game state is currently stored in memory
* Suitable for development and small-scale deployment
* Can be extended with database support for scalability

---
