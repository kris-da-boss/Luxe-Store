import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

// readyState 1 means Mongoose is connected to MongoDB
router.get("/", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "error",
    database: connected ? "connected" : "disconnected",
  });
});

export default router;
