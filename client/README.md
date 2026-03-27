# WordWeave Client

The WordWeave Client is the frontend interface of the game, responsible for user interaction, real-time updates, and communication with the backend server.

It provides a lightweight and responsive interface where players can join matches, submit words, view scores, and receive hints.

---

## Features

### Real-Time Gameplay Interface

* Connects to the backend using WebSockets
* Displays puzzle letters dynamically
* Allows simultaneous word submissions

---

### Multiplayer Interaction

* Join private rooms using room codes
* Participate in random matchmaking
* Receive live updates from other players

---

### Game Feedback System

* Auto-disappearing notifications for actions and errors
* Displays personal word discoveries
* Shows real-time score updates

---

### Hint System Integration

* Displays hint availability
* Allows players to request hints
* Shows partial word hints received from server

---

## Tech Stack

* HTML
* CSS
* JavaScript
* Vite
* Socket.io Client

---

## Project Structure

```id="1jdb0o"
vite-project/
│
├── src/
│   ├── main.js
│   ├── style.css
│
├── index.html
├── package.json
```

---

## Installation

```bash id="0qz4a3"
cd client/vite-project
npm install
npm run dev
```

---

## Usage

1. Start the backend server
2. Run the client using Vite
3. Open the application in the browser
4. Join a room or start matchmaking
5. Begin forming words from the given letters

---

## Notes

* This client is designed to work with the WordWeave server
* All game logic and validation are handled on the backend
* The client focuses on rendering and user interaction

---
