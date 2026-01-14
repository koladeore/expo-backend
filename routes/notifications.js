import express from "express";
import Token from "../models/Token.js";
import Notification from "../models/Notification.js";
import { Expo } from "expo-server-sdk";

const router = express.Router();
const expo = new Expo();

router.post("/", async (req, res) => {
  const { title, body } = req.body;

  if (!title || !body) {
    return res.status(400).json({ message: "Title & body required" });
  }

  try {
    const tokens = await Token.find({});
    const messages = [];

    for (const { token } of tokens) {
      if (!Expo.isExpoPushToken(token)) {
        // ❌ Remove invalid token
        await Token.deleteOne({ token });
        continue;
      }

      messages.push({
        to: token,
        sound: "default",
        title,
        body,
      });
    }

    /* 🔕 NOTHING TO SEND */
    if (!messages.length) {
      return res.json({ message: "No valid tokens" });
    }

    /* 🚀 SEND IN CHUNKS */
    const chunks = expo.chunkPushNotifications(messages);
    const tickets = [];

    for (const chunk of chunks) {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
    }

    /* 🧾 SAVE ONLY SENT NOTIFICATIONS */
    await Notification.insertMany(
      messages.map((msg) => ({
        title,
        body,
        token: msg.to,
      }))
    );

    res.json({ success: true, tickets });
  } catch (err) {
    console.error("Notification error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
