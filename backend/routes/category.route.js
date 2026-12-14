import express from "express";
import { getCategories, insertCategory } from "../controllers/category.controller.js";
import { verifyAdmin } from "../middleware/jwt.js";

const router = express.Router();

router.get("/", getCategories);
router.post("/", verifyAdmin, insertCategory);

export default router;
