import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import userRoute from "./routes/user.route.js";
import gigRoute from "./routes/gig.route.js";
import orderRoute from "./routes/order.route.js";
import conversationRoute from "./routes/conversation.route.js";
import messageRoute from "./routes/message.route.js";
import reviewRoute from "./routes/review.route.js";
import authRoute from "./routes/auth.route.js";
import categoryroute from "./routes/category.route.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import http from "http"; // Import http module

// Import socket.io
import { Server } from "socket.io";

const app = express();
dotenv.config();

const connect = async () => {
    try {
        await mongoose.connect(process.env.MONGO);
        console.log("connected to mongodb!");
    } catch (error) {
        //console.log(error);
    }
}

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());


app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/gigs", gigRoute);
app.use("/api/orders", orderRoute);
app.use("/api/conversations", conversationRoute);
app.use("/api/messages", messageRoute);
app.use("/api/reviews", reviewRoute);
app.use("/api/categories", categoryroute);

app.use((err, req, res, next) => {
    const errorStatus = err.status || 500
    const errorMessage = err.message || "something went wrong!!"

    return res.status(errorStatus).send(errorMessage);
})

// Create HTTP server
const server = http.createServer(app);

// Initialize socket.io with the HTTP server
const io = new Server(server);

io.on('connection', (socket) => {
    console.log('a user connected');

    socket.on('join-room', (roomId, userId) => {
        socket.join(roomId);
        socket.to(roomId).emit('user-connected', userId);

        socket.on('disconnect', () => {
            socket.to(roomId).emit('user-disconnected', userId);
        });
    });

    socket.on('send-message', (roomId, message) => {
        socket.to(roomId).emit('receive-message', message);
    });
});

server.listen(8000, () => {
    connect();
    console.log("baCKEND SERVER IS RUNNING!")
});
