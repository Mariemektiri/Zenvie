import express from "express";
import http from "http";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import cors from "cors";
import { PORT, MONGO_URL, corsOrigin } from "./config.js";
import authRoute from "./routes/auth.route.js";
import userRoute from "./routes/user.route.js";
import gigRoute from "./routes/gig.route.js";
import orderRoute from "./routes/order.route.js";
import conversationRoute from "./routes/conversation.route.js";
import messageRoute from "./routes/message.route.js";
import reviewRoute from "./routes/review.route.js";
import categoryRoute from "./routes/category.route.js";
import uploadRoute, { UPLOAD_DIR } from "./routes/upload.route.js";
import { initSocket } from "./socket.js";
import { seedCategories } from "./utils/seed.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();

app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Uploaded files (gig images, avatars, certificates) are stored on disk.
app.use(
  "/uploads",
  express.static(UPLOAD_DIR, {
    maxAge: "7d",
    setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
  })
);

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/gigs", gigRoute);
app.use("/api/orders", orderRoute);
app.use("/api/conversations", conversationRoute);
app.use("/api/messages", messageRoute);
app.use("/api/reviews", reviewRoute);
app.use("/api/categories", categoryRoute);
app.use("/api/upload", uploadRoute);

app.use("/api", (req, res) => res.status(404).json({ message: "Route not found" }));
app.use(errorHandler);

const server = http.createServer(app);
initSocket(server);

const start = async () => {
  try {
    await mongoose.connect(MONGO_URL);
    console.log(`Connected to MongoDB (${MONGO_URL})`);
  } catch (err) {
    console.error(`Could not connect to MongoDB at ${MONGO_URL}.`);
    console.error("Make sure MongoDB is running, or set MONGO in backend/.env.");
    console.error(err.message);
    process.exit(1);
  }

  await seedCategories();

  server.listen(PORT, () => {
    console.log(`ZenVie API running on http://localhost:${PORT}`);
  });
};

start();
