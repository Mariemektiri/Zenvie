import express from "express";
import {
  createGig,
  deleteGig,
  getGig,
  getGigs,
  updateGig
} from "../controllers/gig.controller.js";
import { verifyToken } from "../middleware/jwt.js";

const router = express.Router();

router.post("/", verifyToken, createGig);
router.delete("/:id", verifyToken, deleteGig);
router.get("/single/:id", getGig);
router.get("/", getGigs);
router.put("/:id", verifyToken, updateGig); 
router.get('/categories', async (req, res) => {
  try {
    const categories = await Gig.distinct('cat');
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;