const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

const users = new Map(); // socket.id -> { name, room }

function systemMsg(text) {
  return { name: "System", text, time: new Date().toLocaleTimeString() };
}

io.on("connection", (socket) => {
  socket.on("join", ({ name, room }) => {
    if (!name || !room) return;

    users.set(socket.id, { name, room });
    socket.join(room);

    socket.emit("message", systemMsg(`Vítej v místnosti "${room}", ${name}!`));
    socket.to(room).emit("message", systemMsg(`${name} se připojil(a).`));

    const count = io.sockets.adapter.rooms.get(room)?.size || 1;
    io.to(room).emit("roomInfo", { room, count });
  });

  socket.on("sendMessage", (text) => {
    const user = users.get(socket.id);
    if (!user || !text?.trim()) return;

    io.to(user.room).emit("message", {
      name: user.name,
      text: text.trim(),
      time: new Date().toLocaleTimeString(),
    });
  });

  socket.on("disconnect", () => {
    const user = users.get(socket.id);
    if (!user) return;

    users.delete(socket.id);
    socket.to(user.room).emit("message", systemMsg(`${user.name} odešel/odešla.`));

    const count = io.sockets.adapter.rooms.get(user.room)?.size || 0;
    io.to(user.room).emit("roomInfo", { room: user.room, count });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`✅ http://localhost:${PORT}`));
