import express from "express";
import {
  createGig,
  deleteGig,
  getGig,
  getGigs,
  getGigCategories,
  updateGig,
} from "../controllers/gig.controller.js";
import { verifyToken } from "../middleware/jwt.js";

const router = express.Router();

router.get("/", getGigs);
router.get("/categories", getGigCategories);
router.get("/single/:id", getGig);
router.post("/", verifyToken, createGig);
router.put("/:id", verifyToken, updateGig);
router.delete("/:id", verifyToken, deleteGig);

export default router;
