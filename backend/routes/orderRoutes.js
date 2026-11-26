import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  createOrder,
  getOrders,
  getStats,
  getOrder,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

// Stops spam: at most 20 orders per hour from one address
const orderLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many orders from this connection. Please try again later." },
});

// Public: customers place orders
router.post("/", orderLimiter, createOrder);

// Admin only ("/stats" must come before "/:id")
router.get("/stats", protect, getStats);
router.get("/", protect, getOrders);
router.get("/:id", protect, getOrder);
router.patch("/:id/status", protect, updateOrderStatus);

export default router;
