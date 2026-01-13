import express from "express";
import Token from "../models/Token.js";

const router = express.Router();

// Save device token
router.post("/", async (req, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ message: "Token required" });

  try {
    await Token.updateOne({ token }, { token }, { upsert: true });
    res.json({ message: "Token saved" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
