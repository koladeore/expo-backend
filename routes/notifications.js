import express from "express";
import Token from "../models/Token.js";
import Notification from "../models/Notification.js";
import { Expo } from "expo-server-sdk";

const router = express.Router();
const expo = new Expo();

// Send notification
router.post("/", async (req, res) => {
  const { title, body } = req.body;
  if (!title || !body)
    return res.status(400).json({ message: "Title & body required" });

  try {
    const tokens = await Token.find({});
    const messages = [];

    tokens.forEach(({ token }) => {
      if (Expo.isExpoPushToken(token)) {
        messages.push({
          to: token,
          sound: "default",
          title,
          body,
        });
      }
    });

    // Save notifications to DB
    const savedNotifications = await Notification.insertMany(
      tokens.map(({ token }) => ({ title, body, token }))
    );

    // Send notifications in chunks
    const chunks = expo.chunkPushNotifications(messages);
    const tickets = [];
    for (let chunk of chunks) {
      tickets.push(await expo.sendPushNotificationsAsync(chunk));
    }

    res.json({ message: "Notifications sent", tickets, savedNotifications });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
