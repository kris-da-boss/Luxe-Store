import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import healthRoutes from "./routes/healthRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import seedIfEmpty from "./utils/seed.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Only these websites may call our API (comma-separated list in CLIENT_URL)
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Luxe Store API is running" });
});

app.use("/api/health", healthRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);

// These two must stay LAST so they catch anything the routes above did not handle
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  await connectDB();

  // One-time starter data: set SEED_ON_START=true in Render's environment
  if (process.env.SEED_ON_START === "true") {
    await seedIfEmpty();
  }

  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

startServer();
