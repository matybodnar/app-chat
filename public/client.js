const socket = io();

const joinSection = document.getElementById("join");
const chatSection = document.getElementById("chat");

const joinForm = document.getElementById("joinForm");
const nameInput = document.getElementById("name");
const roomInput = document.getElementById("room");

const roomInfoEl = document.getElementById("roomInfo");
const messagesEl = document.getElementById("messages");

const msgForm = document.getElementById("msgForm");
const msgInput = document.getElementById("msg");

const leaveBtn = document.getElementById("leaveBtn");

let joined = false;

function addMessage({ name, text, time }) {
  const div = document.createElement("div");
  div.className = "msg" + (name === "System" ? " system" : "");

  const header = document.createElement("div");
  header.className = "msgHeader";
  header.textContent = `${name} • ${time}`;

  const body = document.createElement("div");
  body.className = "msgBody";
  body.textContent = text;

  div.appendChild(header);
  div.appendChild(body);

  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

joinForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const room = roomInput.value.trim();
  if (!name || !room) return;

  socket.emit("join", { name, room });

  joinSection.classList.add("hidden");
  chatSection.classList.remove("hidden");
  joined = true;

  msgInput.focus();
});

msgForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = msgInput.value;
  if (!text.trim()) return;

  socket.emit("sendMessage", text);
  msgInput.value = "";
  msgInput.focus();
});

leaveBtn.addEventListener("click", () => {
  // nejjednodušší “leave”: reload stránky (odpojí socket)
  window.location.reload();
});

socket.on("message", (msg) => addMessage(msg));

socket.on("roomInfo", ({ room, count }) => {
  roomInfoEl.textContent = `Místnost: ${room} • online: ${count}`;
});

// když někdo otevře chat a hned refreshne atd.
window.addEventListener("beforeunload", () => {
  if (joined) socket.disconnect();
});
