import express from "express";
import multer from "multer";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import createError from "../utils/createError.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// The extension comes from the MIME type, never from the client's file name.
const ALLOWED_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
};

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const name = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
    cb(null, name + ALLOWED_TYPES[file.mimetype]);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES[file.mimetype]) return cb(null, true);
    cb(createError(400, "Only JPG, PNG, WEBP, GIF or PDF files are allowed"));
  },
});

const router = express.Router();

// POST /api/upload  (multipart field "file")  ->  { url: "/uploads/<name>" }
router.post("/", upload.single("file"), (req, res, next) => {
  if (!req.file) return next(createError(400, "No file received"));
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

export default router;
