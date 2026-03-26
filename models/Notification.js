import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  title: String,
  body: String,
  token: String,
  data: { type: mongoose.Schema.Types.Mixed, default: {} }, // allows storing custom data like IDs or types
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Notification", notificationSchema);
