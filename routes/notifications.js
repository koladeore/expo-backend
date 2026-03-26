import express from "express";
import Token from "../models/Token.js";
import Notification from "../models/Notification.js";
import { Expo } from "expo-server-sdk";

const router = express.Router();
const expo = new Expo();

router.post("/", async (req, res) => {
  // Added "data" so you can pass custom information to your app for the in-app banner
  const { title, body, data } = req.body;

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
        data: data || { type: "default" }, // attach any extra info (e.g., type="payment", "chat")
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
        data: data || {}, // store the payload in DB too
        token: msg.to,
      }))
    );

    res.json({ success: true, tickets });
  } catch (err) {
    console.error("Notification error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get notifications for a specific token
router.get("/:token", async (req, res) => {
  const { token } = req.params;

  try {
    const notifications = await Notification.find({ token }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    console.error("Fetch notifications error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Mark a single notification as read
router.patch("/:id/read", async (req, res) => {
  const { id } = req.params;

  try {
    const notification = await Notification.findByIdAndUpdate(
      id,
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json(notification);
  } catch (err) {
    console.error("Update notification error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Mark all notifications as read for a specific token
router.patch("/mark-all-read/:token", async (req, res) => {
  const { token } = req.params;

  try {
    await Notification.updateMany({ token, read: false }, { read: true });
    res.json({ message: "All notifications marked as read" });
  } catch (err) {
    console.error("Mark all read error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
