
import express from "express";
import { createServer } from "http";
import { Server, Socket } from "socket.io";
import path from "path";

const app = express();
const server = createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

interface ChatMessage {
    username: string;
    message: string;
    time: string;
}

const users = new Map<string, string>();

// Store chat messages while the server is running
const messages: ChatMessage[] = [];

io.on("connection", (socket: Socket) => {
    console.log("A user connected:", socket.id);

    socket.on("join", (username: string) => {
        users.set(socket.id, username);

        io.emit("online users", Array.from(users.values()));

        // Send previous messages to the newly connected user
        messages.forEach((chatMessage) => {
            socket.emit("new message", chatMessage);
        });
    });

    socket.on("send message", (message: string) => {
        const username = users.get(socket.id);

        if (!username || !message.trim()) {
            return;
        }

        const chatMessage: ChatMessage = {
            username,
            message: message.trim(),
            time: new Date().toLocaleTimeString()
        };

        // Save the message
        messages.push(chatMessage);

        // Send message to all connected users
        io.emit("new message", chatMessage);
    });

    socket.on("disconnect", () => {
        users.delete(socket.id);

        io.emit("online users", Array.from(users.values()));

        console.log("A user disconnected:", socket.id);
    });
});

server.listen(3000, () => {
    console.log("Server is listening on port 3000");
});
