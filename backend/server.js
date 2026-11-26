import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import healthRoutes from "./routes/healthRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import { isCloudinaryConfigured } from "./utils/cloudinary.js";
import seedIfEmpty from "./utils/seed.js";
import ensureAdmin from "./utils/createAdmin.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Render sits in front of the server, so trust it to tell us the visitor's real address
// (needed for the login rate limit)
app.set("trust proxy", 1);

// Only these websites may call our API (comma-separated list in CLIENT_URL)
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => {
  res.json({ message: "Luxe Store API is running" });
});

app.use("/api/health", healthRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/orders", orderRoutes);

// These two must stay LAST so they catch anything the routes above did not handle
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error("JWT_SECRET is missing or too short (use at least 32 characters).");
    process.exit(1);
  }

  if (!isCloudinaryConfigured()) {
    console.warn("Cloudinary settings are missing: product photo uploads are disabled.");
  }

  await connectDB();

  // One-time starter data: set SEED_ON_START=true in Render's environment
  if (process.env.SEED_ON_START === "true") {
    await seedIfEmpty();
  }

  await ensureAdmin();

  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

startServer();
