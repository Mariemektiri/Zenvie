import express from "express";
import {
  register,
  login,
  logout,
  me,
  becomeSeller,
  approveTherapist,
} from "../controllers/auth.controller.js";
import { verifyToken, verifyAdmin } from "../middleware/jwt.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", verifyToken, me);
router.post("/become-seller", verifyToken, becomeSeller);
router.post("/approve-therapist/:userId", verifyAdmin, approveTherapist);

export default router;
