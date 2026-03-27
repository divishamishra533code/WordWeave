const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

const PUZZLE = {
  letters: ["S","T","A","R","E"],
  validWords: ["star","stare","tear","rate","ear"]
};

const rooms = {};
let waitingPlayer = null;

io.on("connection", (socket) => {

  console.log("Player connected:", socket.id);

  // ================= RANDOM MATCH =================
  socket.on("find_match", () => {

    if (waitingPlayer && waitingPlayer.id !== socket.id) {

      const roomId = "room_" + Date.now();

      rooms[roomId] = {
        players: [waitingPlayer.id, socket.id],

        puzzle: PUZZLE,

        foundWords: {
          [waitingPlayer.id]: [],
          [socket.id]: []
        },

        scores: {
          [waitingPlayer.id]: 0,
          [socket.id]: 0
        },

        hintProgress: {
          [waitingPlayer.id]: 0,
          [socket.id]: 0
        },

        hintsUsed: {
          [waitingPlayer.id]: false,
          [socket.id]: false
        }
      };

      waitingPlayer.join(roomId);
      socket.join(roomId);

      io.to(roomId).emit("match_found", roomId);
      io.to(roomId).emit("puzzle_data", PUZZLE);
      io.to(roomId).emit("score_update", rooms[roomId].scores);

      waitingPlayer = null;

    } else {

      waitingPlayer = socket;
      socket.emit("waiting_match");

    }

  });

  // ================= FRIEND ROOM =================
  socket.on("join_room", (roomId) => {

    socket.join(roomId);

    if (!rooms[roomId]) {

      rooms[roomId] = {
        players: [],
        puzzle: PUZZLE,
        foundWords: {},
        scores: {},
        hintProgress: {},
        hintsUsed: {}
      };

    }

    const room = rooms[roomId];

    if (room.players.length >= 4) {
      socket.emit("room_full");
      return;
    }

    if (!room.players.includes(socket.id)) {

      room.players.push(socket.id);

      room.scores[socket.id] = 0;
      room.foundWords[socket.id] = [];
      room.hintProgress[socket.id] = 0;
      room.hintsUsed[socket.id] = false;

    }

    if (room.players.length < 2) {

      io.to(roomId).emit("waiting");
      io.to(roomId).emit("score_update", room.scores);
      return;

    }

    io.to(roomId).emit("puzzle_data", PUZZLE);
    io.to(roomId).emit("score_update", room.scores);

  });

  // ================= WORD SUBMIT =================
  socket.on("submit_word", ({ room: roomId, word }) => {

    const room = rooms[roomId];
    if (!room) return;

    word = word.toLowerCase().trim();

    if (word.length < 3) {
      socket.emit("invalid_word", "Minimum 3 letters required");
      return;
    }

    const puzzle = room.puzzle;

    // ================= PUZZLE WORD =================
    if (puzzle.validWords.includes(word)) {

      if (room.foundWords[socket.id].includes(word)) {
        socket.emit("invalid_word", "Already used by you");
        return;
      }

      room.foundWords[socket.id].push(word);
      room.scores[socket.id] += 1;

      socket.emit("word_result", { word });

      io.to(roomId).emit("score_update", room.scores);

      // win condition
      if (
        room.foundWords[socket.id].length ===
        puzzle.validWords.length
      ) {

        io.to(roomId).emit("game_over", socket.id);

        delete rooms[roomId];
        return;

      }

      return;
    }

    // ================= EXTRA WORD =================
    room.hintProgress[socket.id] += 1;

    socket.emit(
      "invalid_word",
      "Not part of puzzle, but progress toward hint!"
    );

    if (room.hintProgress[socket.id] === 5) {

      socket.emit("hint_available");

      room.hintProgress[socket.id] = 0;

    }

  });

  // ================= REQUEST HINT =================
  socket.on("request_hint", ({ room: roomId }) => {

    const room = rooms[roomId];
    if (!room) return;

    if (room.hintsUsed[socket.id]) return;

    const puzzle = room.puzzle;

    const remainingWords = puzzle.validWords.filter(
      w => !room.foundWords[socket.id].includes(w)
    );

    if (remainingWords.length === 0) return;

    const word =
      remainingWords[Math.floor(Math.random() * remainingWords.length)];

    const index = Math.floor(Math.random() * word.length);

    let hint = "";

    for (let i = 0; i < word.length; i++) {
      hint += (i === index) ? word[i].toUpperCase() : "_";
    }

    room.hintsUsed[socket.id] = true;

    socket.emit("hint_word", hint);

  });

});

server.listen(5000, () =>
  console.log("WordWeave server running on port 5000")
);