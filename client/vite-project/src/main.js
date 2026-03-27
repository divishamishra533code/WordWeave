import "./style.css";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

const app = document.querySelector("#app");

let myId = null;
let currentRoom = null;

// ================= CONNECTION =================
socket.on("connect", () => {

  myId = socket.id;

  const status = document.createElement("h2");
  status.innerText = "Connected to WordWeave 🎮";
  app.appendChild(status);

});

// ================= UI ELEMENTS =================

const message = document.createElement("h3");
app.appendChild(message);

const puzzleBox = document.createElement("div");
app.appendChild(puzzleBox);

const scoreBoard = document.createElement("div");
app.appendChild(scoreBoard);

const wordLog = document.createElement("div");
app.appendChild(wordLog);

// ---------- ROOM INPUT ----------
const roomInput = document.createElement("input");
roomInput.placeholder = "Enter Room Code";
app.appendChild(roomInput);

const joinBtn = document.createElement("button");
joinBtn.innerText = "Join Room";
app.appendChild(joinBtn);

// ---------- RANDOM MATCH ----------
const randomBtn = document.createElement("button");
randomBtn.innerText = "Play Random";
app.appendChild(randomBtn);

// ---------- WORD INPUT ----------
const wordInput = document.createElement("input");
wordInput.placeholder = "Type word";
wordInput.style.display = "none";
app.appendChild(wordInput);

const submitBtn = document.createElement("button");
submitBtn.innerText = "Submit Word";
submitBtn.style.display = "none";
app.appendChild(submitBtn);

// ---------- HINT BUTTON ----------
const hintBtn = document.createElement("button");
hintBtn.innerText = "Get Hint";
hintBtn.style.display = "none";
app.appendChild(hintBtn);

// ================= FRIEND ROOM =================
joinBtn.onclick = () => {

  const room = roomInput.value.trim();

  if (!room) {
    addLog("Enter room code first");
    return;
  }

  currentRoom = room;

  socket.emit("join_room", room);

  wordInput.style.display = "inline";
  submitBtn.style.display = "inline";

};

// ================= RANDOM MATCH =================
randomBtn.onclick = () => {

  socket.emit("find_match");

  message.innerText = "Searching for opponent...";

};

socket.on("waiting_match", () => {

  message.innerText = "Waiting for player...";

});

socket.on("match_found", (roomId) => {

  currentRoom = roomId;

  message.innerText = "Match Found! Start solving.";

  wordInput.style.display = "inline";
  submitBtn.style.display = "inline";

});

// ================= PUZZLE =================
socket.on("puzzle_data", (puzzle) => {

  puzzleBox.innerHTML = "<h3>Puzzle Letters</h3>";

  const letters = document.createElement("p");

  letters.style.fontSize = "26px";
  letters.style.fontWeight = "bold";

  letters.innerText = puzzle.letters.join("  ");

  puzzleBox.appendChild(letters);

});

// ================= SUBMIT WORD =================
submitBtn.onclick = () => {

  const word = wordInput.value.trim();

  if (!word) return;

  socket.emit("submit_word", {
    room: currentRoom,
    word
  });

  wordInput.value = "";

};

// ================= SCORE UPDATE =================
socket.on("score_update", (scores) => {

  scoreBoard.innerHTML = "<h3>Score Board</h3>";

  for (let id in scores) {

    const p = document.createElement("p");

    p.innerText =
      id === myId
        ? "You: " + scores[id]
        : "Opponent: " + scores[id];

    scoreBoard.appendChild(p);

  }

});

// ================= WORD RESULT =================
socket.on("word_result", (data) => {

  addLog("You found: " + data.word);

});

// ================= INVALID / EXTRA WORD =================
socket.on("invalid_word", (msg) => {

  addLog(msg);

});

// ================= HINT AVAILABLE =================
socket.on("hint_available", () => {

  hintBtn.style.display = "inline";

  addLog("Hint unlocked! Click 'Get Hint'");

});

// ================= REQUEST HINT =================
hintBtn.onclick = () => {

  socket.emit("request_hint", {
    room: currentRoom
  });

  hintBtn.style.display = "none";

};

// ================= RECEIVE HINT =================
socket.on("hint_word", (hint) => {

  addLog("Hint: " + hint);

});

// ================= GAME OVER =================
socket.on("game_over", (winnerId) => {

  if (winnerId === myId) {
    addLog("🎉 You Win!");
  } else {
    addLog("😢 You Lose!");
  }

  currentRoom = null;

});

// ================= HELPER FUNCTION =================
function addLog(text) {

  const p = document.createElement("p");

  p.innerText = text;

  wordLog.appendChild(p);

}