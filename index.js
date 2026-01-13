import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import tokenRoutes from "./routes/tokens.js";
import notificationRoutes from "./routes/notifications.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json()); // <-- use this instead of bodyParser

// Test route
app.get("/test", (req, res) => res.json({ message: "Server working" }));

// Routes
app.use("/api/tokens", tokenRoutes);
app.use("/api/notifications", notificationRoutes);

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));

const PORT = process.env.PORT || 7070;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
