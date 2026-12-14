import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import Conversation from "./models/conversation.model.js";
import { JWT_KEY, corsOrigin } from "./config.js";

let io;

const readCookie = (header = "", name) => {
  const entry = header
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
};

const room = (conversationId) => `conversation:${conversationId}`;

export const initSocket = (server) => {
  io = new Server(server, { cors: { origin: corsOrigin, credentials: true } });

  // Only logged-in users (valid accessToken cookie) can open a socket.
  io.use((socket, next) => {
    const token = readCookie(socket.handshake.headers.cookie, "accessToken");
    if (!token) return next(new Error("Not authenticated"));
    jwt.verify(token, JWT_KEY, (err, payload) => {
      if (err) return next(new Error("Invalid token"));
      socket.userId = payload.id;
      next();
    });
  });

  io.on("connection", (socket) => {
    // A user may only listen to conversations they belong to.
    socket.on("join-conversation", async (conversationId) => {
      try {
        const conversation = await Conversation.findOne({ id: conversationId });
        if (
          conversation &&
          [conversation.sellerId, conversation.buyerId].includes(socket.userId)
        ) {
          socket.join(room(conversationId));
        }
      } catch {
        /* ignore malformed ids */
      }
    });

    socket.on("leave-conversation", (conversationId) => {
      socket.leave(room(conversationId));
    });
  });

  return io;
};

export const emitToConversation = (conversationId, event, payload) => {
  io?.to(room(conversationId)).emit(event, payload);
};
