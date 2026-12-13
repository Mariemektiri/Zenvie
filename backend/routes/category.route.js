import express from "express";
import { getCategories,insertCategory } from "../controllers/category.controller.js";
const router = express.Router();

router.post('/',insertCategory);
router.get('/',getCategories );

export default router;