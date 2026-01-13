import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  title: String,
  body: String,
  token: String,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Notification", notificationSchema);
