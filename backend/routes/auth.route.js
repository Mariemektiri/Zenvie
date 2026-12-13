import express from "express";
import {register,login,logout}from "../controllers/auth.controller.js";
import { ensureCertifiedTherapist } from "../middleware/certifier.js";

const router = express.Router();
router.post("/register",register)
router.post("/login",login)
router.post("/logout",logout)
router.post('/become-seller', ensureCertifiedTherapist, async (req, res, next) => {
    try {
        const user = await User.findById(req.userId);

        if (!user) return next(createError(404, "User not found!"));

        user.isSeller = true;
        await user.save();

        res.status(200).json({ message: "You are now a seller." });
    } catch (err) {
        next(err);
    }
});
router.post('/approve-therapist/:userId', async (req, res, next) => {
    try {
      const user = await User.findById(req.params.userId);
      if (!user) return next(createError(404, "User not found!"));
  
      if (!user.certificationFile) return next(createError(400, "No certification file uploaded!"));
  
      // Here you can add logic to verify the certification file (manually or automatically)
      // For simplicity, let's assume the admin approves the certificate
  
      user.isCertifiedTherapist = true;
      user.isCertificateVerified = true;
      await user.save();
  
      res.status(200).json({ message: "Therapist has been approved and certified." });
    } catch (err) {
      next(err);
    }
  });

export default router;