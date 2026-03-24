import express from 'express';
import dotenv from "dotenv";
dotenv.config();
import mongoDBConnect from './mongoDB/connection.js';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import cors from 'cors';
import userRoutes from './routes/user.js';
import chatRoutes from './routes/chat.js';
import messageRoutes from './routes/message.js';
import { Server } from "socket.io";
import Message from './models/messageModel.js';
import chatbotRoutes from "./routes/chatbotRoutes.js";
import { chatWithBot } from "./controllers/chatbotController.js";

const app = express();

const PORT = process.env.PORT || 8000;
const BOT_ID = "bot123";

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
}));

app.use('/', userRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/message', messageRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api", chatbotRoutes);

mongoose.set('strictQuery', false);
mongoDBConnect();

const server = app.listen(PORT, () => {
  console.log(`Server running on PORT ${PORT}`);
});

const io = new Server(server, {
  pingTimeout: 60000,
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:3001'],
  },
});

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  // ✅ USER SETUP
  socket.on("setup", (userData) => {
    socket.join(userData._id);
    socket.emit("connected");
  });

  // ✅ JOIN ROOM
  socket.on("join room", (room) => {
    socket.join(room);
    console.log("Joined:", room);
  });

  // ✅ TYPING EVENTS (FIXED)
  socket.on("typing", (room) => {
    socket.to(room).emit("typing", room);
  });

  socket.on("stop typing", (room) => {
    socket.to(room).emit("stop typing", room);
  });

  // ✅ NORMAL MESSAGE
  socket.on("new message", (msg) => {
    const chat = msg.chatId;
    if (!chat?._id) return;

    socket.to(chat._id.toString()).emit("message received", msg);
  });

  // ✅ BOT MESSAGE
  socket.on("sendMessage", async (data) => {
    const { sender, receiver, message } = data;

    if (receiver === BOT_ID) {
      const reply = await chatWithBot(message);

      socket.emit("receiveMessage", {
        sender: BOT_ID,
        receiver: sender,
        message: reply,
      });
    } else {
      socket.to(receiver).emit("receiveMessage", data);
    }
  });

  // ✅ REACTION
  socket.on("react message", async (data) => {
    try {
      const { messageId, emoji, userId } = data;

      const message = await Message.findById(messageId).populate({
        path: "chatId",
        populate: { path: "users", select: "_id" },
      });

      if (!message) return;

      const existing = message.reactions.find(
        r => r.user.toString() === userId.toString()
      );

      if (existing) {
        existing.emoji === emoji
          ? message.reactions = message.reactions.filter(r => r.user.toString() !== userId.toString())
          : existing.emoji = emoji;
      } else {
        message.reactions.push({ user: userId, emoji });
      }

      await message.save();

      const updated = await Message.findById(messageId)
        .populate("sender", "name profilePic email");

      socket.to(message.chatId._id.toString())
        .emit("reaction received", updated);

    } catch (err) {
      console.log("Reaction error:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("Disconnected");
  });
});